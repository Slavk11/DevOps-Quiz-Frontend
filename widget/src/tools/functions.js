import _ from "lodash";
import $ from "jquery";
import color from "tinycolor2";

import {
    DISCOUNT_ACTION_FIXET,
    DISCOUNT_ACTION_INCREASE,
    DISCOUNT_ACTION_NONE,
    FILE_UPLOAD_URL,
    QF_ANSWER,
    QF_ANSWER_IMAGE,
    QF_ANSWER_TITLE,
    QF_ANSWER_VALUE,
    QF_ANSWERWS,
    QF_CONTACTS_LIST,
    QF_DISCOUNT_ACTION,
    QF_DISCOUNT_FINAL_VOLUME,
    QF_DISCOUNT_INCREASE_BY,
    QF_DISCOUNT_INCREMENT,
    QF_DISCOUNT_SET,
    QF_DISCOUNT_VISIBLE,
    QF_DISCOUNT_VOLUME,
    QF_LANGUAGE,
    QF_QUESTION_DESCRIPTION,
    QF_QUESTION_TITLE,
    QF_QUESTIONS,
    QF_QUIZ_DESCRIPTION,
    QF_QUIZ_SYS_NAME,
    QF_QUIZ_TITLE,
    QF_REQUEST_CONTACTS,
    QF_RESULT_BINDING,
    QF_RESULT_MASS,
    QF_RESULT_WEIGHT,
    QF_RESULTS,
    QF_TYPE,
    QF_UNIT,
    QF_VALUE,
    QT_FILE,
    QT_MOTIVATOR,
    QT_OPTION,
    QT_OPTION_IMAGE,
    RCP_URL,
    RF_QUESTION_NUMBER,
    RF_RESULT,
    RF_SESSION_ID,
    RF_TOTAL_STEPS,
    QF_MULTIPLE,
    ANIMATION_TYPES,
} from "../constants/question";

/**
 * Выбираем ерезультат в соответсвии с весами ответов
 * @param config - конфиг опроса
 * @returns {boolean} - конфиг ответа или false если не один не подошел тогда
 * выводится дефолтовый ответ из поля quiz_result_text
 */
export const calcResult = config => {
    let results = _.cloneDeep(config[QF_RESULTS]);
    const questions = config[QF_QUESTIONS];

    results = results.map(item => {
        item[QF_RESULT_MASS] = 0;
        return item;
    });

    questions.map(item => {
        const value = item[QF_VALUE];
        const answers = item[QF_ANSWERWS];
        if (value) {
            value.map(val => {
                if (answers[val.id] && answers[val.id][QF_RESULT_BINDING]) {
                    const weight = answers[val.id][QF_RESULT_WEIGHT] || 1;
                    if (results[answers[val.id][QF_RESULT_BINDING]]) {
                        results[answers[val.id][QF_RESULT_BINDING]][QF_RESULT_MASS] += weight;
                    }
                } else {
                    if (!_.isUndefined(answers[val.id])) {
                        if (!_.isUndefined(answers[val.id][QF_RESULT_BINDING])) {
                            if (results[answers[val.id][QF_RESULT_BINDING]]) {
                                results[answers[val.id][QF_RESULT_BINDING]][QF_RESULT_MASS] += 1;
                            }
                        }
                    }
                }
            });
        }
    });

    results = _.orderBy(results, QF_RESULT_MASS).reverse();

    var res = results.length && _.has(results[0], [QF_RESULT_MASS]) && results[0][QF_RESULT_MASS] === 0
        ? false
        : results[0];

    if (res) {
        return res;
    } else {
        if (results.length) {
            return results[0];
        } else {
            return false;
        }
    }
};

/**
 * Определяет в ифрейме ли запущен тест
 * @returns {boolean}
 */
export const inIframe = () => {
    try {
        return window.self !== window.top;
    } catch (e) {
        return true;
    }
};

/**
 * Отправляет результаты теста
 * @param state - состояние теста завершен или нет
 * @param sessionId - id текущей сессии статистики
 * @param ref - урл на котором открыт опрос
 * @param revision_id - ид ревизии приходит с конфигом
 * @param quizHash - ид опроса
 * @param currentAnswers - текущие ответы
 * @param currentQuestion - текущий вопрос
 * @param result - результат (не обязательный для незавершенного опроса)
 * @param discount - итоговая скидка (не обязательный для незавершенного опроса)
 */
export const sendProgress = (
    state,
    sessionId,
    ref,
    revision_id,
    quizHash,
    currentAnswers,
    currentQuestion,
    result = {},
    discount = null,
    roistatCookie,
) => {
    let resultData = {
        [QF_QUIZ_SYS_NAME]: currentAnswers[QF_QUIZ_SYS_NAME] || "",
        [QF_QUIZ_TITLE]: currentAnswers[QF_QUIZ_TITLE],
        [QF_QUIZ_DESCRIPTION]: currentAnswers[QF_QUIZ_DESCRIPTION],
        [QF_LANGUAGE]: currentAnswers[QF_LANGUAGE],
        [QF_QUESTIONS]: [],
        [QF_DISCOUNT_FINAL_VOLUME]: _.isNull(discount) ? null : parseFloat(parseFloat(discount).toFixed(2)),
        [RF_RESULT]: result || {}
    };
    let contacts = {};
    currentAnswers[QF_CONTACTS_LIST].map(item => {
        if (item[1]) {
            contacts[item[0]] = item[2] || "";
        }
    });

    currentAnswers[QF_QUESTIONS].map((item, index) => {
        if (item[QF_VALUE] && item[QF_VALUE].length) {
            let data = {
                [QF_QUESTION_TITLE]: item[QF_QUESTION_TITLE],
                [QF_TYPE]: item[QF_TYPE],
                [RF_QUESTION_NUMBER]: parseInt(index) + 1
            };
            if (item[QF_VALUE].length === 1) {
                const answers = item[QF_ANSWERWS];
                const value = item[QF_VALUE][0];
                let answer = {
                    [QF_ANSWER_VALUE]: _.isBoolean(value.value) ? answers[value.id][QF_ANSWER_TITLE] : value.value
                };
                if (!_.isUndefined(answers[value.id][QF_UNIT])) {
                    answer[QF_UNIT] = answers[value.id][QF_UNIT];
                }
                if (!_.isUndefined(answers[value.id][QF_ANSWER_IMAGE])) {
                    answer[QF_ANSWER_IMAGE] = answers[value.id][QF_ANSWER_IMAGE] || "";
                }

                if (item[QF_TYPE] === QT_FILE) {
                    answer[QF_ANSWER_VALUE] = answer[QF_ANSWER_VALUE].url || "";
                }

                data[QF_ANSWER] = answer;
            } else {
                const answers = item[QF_ANSWERWS];
                const values = item[QF_VALUE];
                data[QF_ANSWERWS] = [];

                if (item[QF_TYPE] === QT_FILE) {
                    values.map(item => {
                        data[QF_ANSWERWS].push(item[QF_VALUE].url || "");
                    });
                } else if (item[QF_MULTIPLE]) {
                    values.map(val => {
                        if(val.value === true) {
                            data[QF_ANSWERWS].push(answers[val.id][QF_ANSWER_TITLE]);
                        } else {
                            data[QF_ANSWERWS].push(val.value);
                        }
                    });
                } else {
                    values.map(item => {
                        data[QF_ANSWERWS].push(answers[item.id][QF_ANSWER_TITLE]);
                    });
                }
            }

            resultData[QF_QUESTIONS].push(data);
        }
    });

    return JSON.stringify({
        id: sessionId,
        state: state,
        revision_id: revision_id,
        quiz_hash: quizHash,
        last_step: currentQuestion + 1,
        contacts: JSON.stringify(contacts),
        url: ref,
        [RF_TOTAL_STEPS]: currentAnswers[QF_QUESTIONS].length,
        json_data: JSON.stringify(resultData),
        roistat_cookie: roistatCookie
    });
};

/**
 * Загрузка файла для поля file
 * @param fileData
 * @returns {*}
 */
export const uploadFile = (fileData, progressAction) => {
    let form = new FormData();
    form.append("file", fileData);

    return $.ajax({
        url: FILE_UPLOAD_URL,
        data: form,
        type: "POST",
        contentType: false,
        processData: false,
        xhr: function() {
            var jqXHR = null;
            if (window.ActiveXObject) {
                jqXHR = new window.ActiveXObject("Microsoft.XMLHTTP");
            } else {
                jqXHR = new window.XMLHttpRequest();
            }

            //Upload progress
            jqXHR.upload.addEventListener(
                "progress",
                evt => {
                    if (evt.lengthComputable && _.isFunction(progressAction)) {
                        progressAction(evt);
                    }
                },
                false
            );

            //Download progress
            jqXHR.addEventListener(
                "progress",
                evt => {
                    if (evt.lengthComputable && _.isFunction(progressAction)) {
                        progressAction(evt);
                    }
                },
                false
            );

            return jqXHR;
        }
    });
};

/**
 * Проверяет тип числа float или нет
 * @param n
 * @returns {boolean}
 */
export const isFloat = n => {
    return Number(n) === n && n % 1 !== 0;
};

export const sendMessage = msg => {
    window.parent.postMessage(msg, "*");
};

/**
 * Расчет скидки
 * @param config - конфигурация
 * @param history - история переходов
 * @returns {*}
 */
export const calcDiscount = (config, history) => {
    if (!config[QF_DISCOUNT_VISIBLE]) {
        return false;
    }

    let discount = parseFloat(config[QF_DISCOUNT_VOLUME] || 0);

    history.map(function(id) {
        const question = config[QF_QUESTIONS][id];
        if ([QT_OPTION, QT_OPTION_IMAGE, QT_MOTIVATOR].indexOf(question[QF_TYPE]) > -1 && question[QF_VALUE]) {
            let alredyInc = false;
            question[QF_VALUE].map(function(value) {
                const answer = question[QF_ANSWERWS][value.id];
                if (answer && answer[QF_DISCOUNT_ACTION]) {
                    //новые мобификаторы
                    switch (answer[QF_DISCOUNT_ACTION]) {
                        case DISCOUNT_ACTION_FIXET:
                            discount = parseFloat(answer[QF_DISCOUNT_SET] || discount);
                            break;
                        case DISCOUNT_ACTION_INCREASE:
                            discount = answer[QF_DISCOUNT_INCREASE_BY]
                                ? discount + parseFloat(answer[QF_DISCOUNT_INCREASE_BY])
                                : parseFloat(discount);
                            break;
                        case DISCOUNT_ACTION_NONE:
                            if (config[QF_DISCOUNT_INCREMENT] && !alredyInc ) {
                                discount += parseFloat(config[QF_DISCOUNT_INCREASE_BY]);
                                alredyInc = true;
                            }
                            break;
                    }
                } else if (config[QF_DISCOUNT_INCREMENT] && !alredyInc ) {
                    // старый алгоритм
                    discount += parseFloat(config[QF_DISCOUNT_INCREASE_BY]);
                    alredyInc = true;
                }
            });
        } else if (config[QF_DISCOUNT_INCREMENT]) {
            discount += parseFloat(config[QF_DISCOUNT_INCREASE_BY]);
        }
    });
    return _.isNumber(discount) && String(discount).indexOf(".") > -1 ? parseFloat(discount).toFixed(2) : discount;
};

export const getMotivatorButtonColors = buttonBgColor => {
    const mainColor = color(buttonBgColor);
    const additionalColor = mainColor.isLight() ? mainColor.clone().darken(20) : mainColor.clone().lighten(20);

    return {
        bgColor: mainColor.toString(),
        textColor: mainColor.isLight() ? mainColor.darken(100).toString() : mainColor.lighten(100).toString(),
        additionalBgColor: additionalColor.toString(),
        additionalTextColor: additionalColor.isLight()
            ? additionalColor.darken(100).toString()
            : additionalColor.lighten(100).toString()
    };
};

export const getPattern = (format) => {
    const newFormat = format.replace(/[.]/g, '#');
    const regex = /[^#\s\d]/g;
    let find = null;

    const escapedSymbols = '.$^*+()[]';

    let symbols = [];
    while ((find = regex.exec(newFormat)) !== null) {
        if (find.index === regex.lastIndex) {
            regex.lastIndex++;
        }

        symbols.push(find);
    }

    let pattern = _.clone(newFormat);
    symbols.map((item, index) => {
        const isEsc = [...escapedSymbols].find(i => i === item[0]);
        if (isEsc) {
            const itemIndex = (index === 0) ? item.index : (item.index + (3 * index));
            pattern = `${pattern.substr(0, itemIndex)}[\\${item[0]}]${pattern.substr(itemIndex + 1)}`;
        }
    });

    pattern = pattern.replace(/#/g, '[0-9]');
    return pattern;
}

export const IS_TOUCH_DEVICE = window.navigator.maxTouchPoints > 0 || 'ontouchstart' in window.document.documentElement

export const hexToRgb = (hex) => {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

export const getButtonPopupClassNames = (classString, buttonAnimation) =>{
    if (buttonAnimation === ANIMATION_TYPES.PULSE || buttonAnimation === ANIMATION_TYPES.FLARE) {
        return `${classString} ${buttonAnimation}`
    }

    if (buttonAnimation === ANIMATION_TYPES.FLARE_PULSE) {
        const splitAnimations = buttonAnimation.split('_')

        return `${classString} ${splitAnimations[0]}  ${splitAnimations[1]}`
    }

    return classString
}

export const addGoogleMetrika = (googleMetrika) => {
    const { document } = window
    const script = document.createElement("script");
    const script2 = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${googleMetrika}`;
    script2.innerHTML = `
        window.dataLayer = window.dataLayer || []; 
        function gtag(){dataLayer.push(arguments);} 
        gtag('js', new Date()); 
        gtag('config', '${googleMetrika}')
    `;
    document.head.appendChild(script);
    document.head.appendChild(script2);
}