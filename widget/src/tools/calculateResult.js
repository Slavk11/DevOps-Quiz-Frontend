import { calcResult, isFloat, sendMessage, sendProgress } from "./functions";
import _ from "lodash";
import ReactPixel from 'react-facebook-pixel';
import {
    QF_ANSWER_FACTOR,
    QF_ANSWER_FACTOR_DEFAULT,
    QF_ANSWERWS,
    QF_DISCOUNT_VISIBLE,
    QF_MAX,
    QF_MIN,
    QF_QUESTIONS,
    QF_QUIZ_RESULT_TEXT,
    QF_RESULT_DESCRIPTION,
    QF_RESULT_IMAGE,
    QF_RESULT_KIND,
    QF_RESULT_TITLE,
    QF_RESULT_URL,
    QF_RESULT_DELAY,
    QF_RESULT_VALUE,
    QF_RESULTS_FORMULA,
    QF_RESULTS_TYPE,
    QF_RESULTS,
    QF_TYPE,
    QF_VALUE,
    QP_COMPLITE,
    QT_NUMERIC,
    QT_OPTION,
    QT_OPTION_IMAGE,
    RT_FIXED,
    RT_MIXED,
    RT_COMPUTED,
    RT_LINK,
    DC_VALUE,
    DC_MAX,
    DC_MIN,
    DISPLAY_CONDITION,
    LESS_THEN,
    GREAT_THEN,
    RANGE,
    RT_TEXT,
    QF_METRICA_ID, QT_MOTIVATOR,
} from "../constants/question";
import { Parser } from "expr-eval";
import ReactGA from "react-ga";


const getQuizResult = (quizResults, valueResult) => {
    const result = quizResults.filter(res => {
        switch (res[DISPLAY_CONDITION]) {
            case LESS_THEN:
                return res[DC_VALUE] > valueResult;
            case RANGE:
                return res[DC_MAX] >= valueResult && res[DC_MIN] <= valueResult;
            case GREAT_THEN:
                return res[DC_VALUE] < valueResult;
        }
    });

    if (result.length <= 0) {
        return false;
    }

    return result[0];
};

const getParsedDelay = (res = {}) => {
    let delay = res[QF_RESULT_DELAY] || '0'

    delay = delay.replace(',', '.')
    delay = delay * 1000

    return isNaN(delay) ? 0 : delay
}

const calculateResult = (config,
    history,
    quizId,
    revision_id,
    inIFrame,
    sessionId,
    sendProgressAction,
    sended,
    refUrl,
    roistatCookie,
    disableResult,
    fastNav,
    discountLabel) => {
    let title = "";
    let subTitle = "";
    let kind = "text";
    let discount = null;
    let quizResult = null;
    let image = null;
    let yaCounter = null;
    let discount_result = null;
    let discount_res = null;
    let delay = 0

    if (config && config[QF_METRICA_ID]) {
        try {
            yaCounter = new Ya.Metrika({ id: config[QF_METRICA_ID] });
        } catch (e) { }
    }
    if (config && config.fb_metrika) {
        try {
            ReactPixel.init(quizConfig.fb_metrika);
        } catch (e) { }
    }
    /*
    if (config && config.google_metrika) {
        try {
            ReactGA.initialize(config.google_metrika);
        } catch (e) { }

    }
    */

    if (config[QF_RESULTS_TYPE] === RT_FIXED) {
        let res = null;
        if (_.isNull(fastNav)) {
            res = calcResult(config);
        } else {
            res = config[QF_RESULTS][fastNav] ? config[QF_RESULTS][fastNav] : config[QF_RESULTS][0];
        }

        if (res && res[QF_RESULT_KIND] === RT_TEXT) {
            title = res[QF_RESULT_TITLE];
            subTitle = res[QF_RESULT_DESCRIPTION];
            image = res[QF_RESULT_IMAGE] || null;
        } else if (res && res[QF_RESULT_KIND] === RT_LINK && !disableResult) {
            kind = RT_LINK;
            delay = this.getParsedDelay(res)

            if (inIFrame) {
                setTimeout(() => {
                    sendMessage(JSON.stringify({ f: "redirect", url: res[QF_RESULT_URL] }));
                }, delay)
            } else {
                setTimeout(() => {
                    window.location.replace(res[QF_RESULT_URL]);
                }, delay)
            }
        } else {
            res = calcResult(config);
            if (res) {
                title = res[QF_RESULT_TITLE];
                subTitle = res[QF_RESULT_DESCRIPTION];
            } else {
                title = config[QF_QUIZ_RESULT_TEXT];
                subTitle = config[QF_RESULT_DESCRIPTION];
            }

            quizResult = res;
        }
    } else if (config[QF_RESULTS_TYPE] === RT_COMPUTED) {
        let result = 0;
        let variablesValues = {};
        if (config[QF_RESULTS_FORMULA] && !_.isEmpty(config[QF_RESULTS_FORMULA]) && !fastNav) {
            const questions = config[QF_QUESTIONS];
            let expressionFunc = null;
            let variables;
            try {
                expressionFunc = Parser.parse(config[QF_RESULTS_FORMULA]);
                variables = expressionFunc.variables();
            } catch (e) {
                return (<div>
                    <h1 style={{ margin: "25vh 0" }}>Ошибка: проверьте формулу, результат не может быть посчитан</h1>
                </div>);
            }

            if (variables.length) {
                variables.map(variable => {
                    let varToQA = variable
                        .toLocaleUpperCase()
                        .split("Q")[1]
                        .split("A");
                    const question = questions[varToQA[0] - 1];
                    if ([QT_OPTION, QT_OPTION_IMAGE, QT_MOTIVATOR].indexOf(question[QF_TYPE]) > -1) {
                        const answer = question[QF_ANSWERWS][varToQA[1] - 1];
                        const isChecked = _.find(question[QF_VALUE], { id: varToQA[1] - 1 });
                        const field = isChecked ? QF_ANSWER_FACTOR : QF_ANSWER_FACTOR_DEFAULT;
                        variablesValues[variable] = answer && answer[field] ? parseFloat(answer[field]) : 1;
                    } else {
                        let answer = _.find(question[QF_VALUE], {
                            id: varToQA[1] - 1
                        });
                        if (answer && answer["value"]) {
                            variablesValues[variable] = parseFloat(answer.value);
                        } else if (question[QF_TYPE] === QT_NUMERIC) {
                            let answer = question[QF_ANSWERWS][0];
                            if (answer[QF_MIN] && answer[QF_MAX]) {
                                variablesValues[variable] =
                                    (parseFloat(answer[QF_MAX]) - parseFloat(answer[QF_MIN])) / 2;
                            } else {
                                variablesValues[variable] = 0;
                            }
                        } else {
                            variablesValues[variable] = 0;
                        }
                    }
                });
                result = expressionFunc.evaluate(variablesValues);
                result = isFloat(result) ? result.toFixed(2) : parseInt(result);
            } else {
                result = expressionFunc.evaluate();
                result = isFloat(result) ? result.toFixed(2) : parseInt(result);
            }
        }
        title = config[QF_QUIZ_RESULT_TEXT];
        subTitle = config[QF_RESULT_DESCRIPTION];

        if (!fastNav) {
            title = title.replace("{RESULT}", result);
            subTitle = subTitle ? subTitle.replace("{RESULT}", result) : subTitle;

            discount_result = result;
            discount_res = result;
        }

        _.each(variablesValues, (val, key) => {
            title = title.replace(`{${key}}`, val);
            subTitle = subTitle ? subTitle.replace(`{${key}}`, val) : subTitle;
        });
    } else if (config[QF_RESULTS_TYPE] === RT_MIXED) {
        let result = 0;
        let variablesValues = {};
        if (config[QF_RESULTS_FORMULA] && !_.isEmpty(config[QF_RESULTS_FORMULA]) && !fastNav) {
            const questions = config[QF_QUESTIONS];
            const expressionFunc = Parser.parse(config[QF_RESULTS_FORMULA]);
            const variables = expressionFunc.variables();

            if (variables.length) {
                variables.map(variable => {
                    let varToQA = variable
                        .toLocaleUpperCase()
                        .split("Q")[1]
                        .split("A");
                    const question = questions[varToQA[0] - 1];
                    if ([QT_OPTION, QT_OPTION_IMAGE, QT_MOTIVATOR].indexOf(question[QF_TYPE]) > -1) {
                        const answer = question[QF_ANSWERWS][varToQA[1] - 1];
                        const isChecked = _.find(question[QF_VALUE], { id: varToQA[1] - 1 });
                        const field = isChecked ? QF_ANSWER_FACTOR : QF_ANSWER_FACTOR_DEFAULT;
                        variablesValues[variable] = answer && answer[field] ? parseFloat(answer[field]) : 0;
                    } else {
                        let answer = _.find(question[QF_VALUE], {
                            id: varToQA[1] - 1
                        });
                        if (answer && answer["value"]) {
                            variablesValues[variable] = parseFloat(answer.value);
                        } else if (question[QF_TYPE] === QT_NUMERIC) {
                            let answer = question[QF_ANSWERWS][0];
                            if (answer[QF_MIN] && answer[QF_MAX]) {
                                variablesValues[variable] =
                                    (parseFloat(answer[QF_MAX]) - parseFloat(answer[QF_MIN])) / 2;
                            } else {
                                variablesValues[variable] = 0;
                            }
                        } else {
                            variablesValues[variable] = 0;
                        }
                    }
                });
                result = expressionFunc.evaluate(variablesValues);
                result = isFloat(result) ? result.toFixed(2) : parseInt(result);
            } else {
                result = expressionFunc.evaluate();
                result = isFloat(result) ? result.toFixed(2) : parseInt(result);
            }
        }

        quizResult = getQuizResult(config[QF_RESULTS], result);
        if (!_.isNull(fastNav)) {
            quizResult = config[QF_RESULTS][fastNav] ? config[QF_RESULTS][fastNav] : config[QF_RESULTS][0];
        }

        if (quizResult) {
            title = quizResult[QF_RESULT_TITLE];
            subTitle = quizResult[QF_RESULT_DESCRIPTION];
            image = quizResult[QF_RESULT_IMAGE] || null;
            if (quizResult[QF_RESULT_KIND] === RT_LINK && !disableResult) {
                delay =  this.getParsedDelay(quizResult)

                if (inIFrame) {
                    setTimeout(() => {
                        sendMessage(JSON.stringify({ f: "redirect", url: quizResult[QF_RESULT_URL] }));
                    }, delay)
                } else {
                    setTimeout(() => {
                        window.location.replace(quizResult[QF_RESULT_URL]);
                    }, delay)
                }
            }
        } else {
            title = config[QF_QUIZ_RESULT_TEXT];
            subTitle = config[QF_RESULT_DESCRIPTION];
        }

        if (!fastNav) {
            title = title.replace("{RESULT}", result);
            subTitle = subTitle ? subTitle.replace("{RESULT}", result) : subTitle;
            discount_result = result;
            discount_res = result;
        }

        _.each(variablesValues, (val, key) => {
            title = title.replace(`{${key}}`, val);
            subTitle = subTitle ? subTitle.replace(`{${key}}`, val) : subTitle;
        });
    }

    if (config[QF_DISCOUNT_VISIBLE] && discountLabel) {
        discount = discountLabel;
        if (title) {
            title = title.replace("{DISCOUNT}", discount);
            subTitle = subTitle ? subTitle.replace("{DISCOUNT}", discount) : subTitle;

            if (discount_result && discount) {
                discount_result = (discount_result * discount) / 100;

                const dis_result = discount_res - discount_result;
                title = title.replace("{DISCOUNT_RESULT}", dis_result);
                subTitle = subTitle ? subTitle.replace("{DISCOUNT_RESULT}", dis_result) : subTitle;
            }
        }
    }

    if (!sended) {
        if (disableResult) {
            title = "Результат скрыт(в том числе и для посетителей), поскольку не подключен пакет PRO для данного типа квизов.";
        }
        sendProgressAction(
            sendProgress(
                QP_COMPLITE,
                sessionId,
                refUrl,
                revision_id,
                quizId,
                config,
                _.last(history),
                {
                    [QF_RESULT_KIND]: kind,
                    [QF_RESULT_VALUE]: ''
                },
                discount,
                roistatCookie
            ),
            true
        );
        if (yaCounter) {
            yaCounter.reachGoal("ENQUIZ_RESULT");
            console.log("ATTEMPT TO LOG GOAL ENQUIZ_RESULT");
        }
        if (config.fb_metrika) {
            ReactPixel.trackCustom("ENQUIZ_RESULT");
        }
        /*
        if (config.google_metrika) {
            ReactGA.event({
                category: 'enquiz',
                action: 'ENQUIZ_RESULT',
            });
        }
        */
        if (config.google_metrika && window.gtag) {
            gtag('event', 'ENQUIZ_RESULT', {'event_category': 'enquiz'});
        }
    }
}

export default calculateResult;
