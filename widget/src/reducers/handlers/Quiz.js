import Handler from "./Handler";
import React from 'react';
import _ from "lodash";
import * as types from "../../constants/actionTypes";
import * as cnt from "../../constants/question";
import { inIframe, sendProgress, calcDiscount, getPattern } from "../../tools/functions";
import $ from "jquery";
import Swal from 'sweetalert2';
import ReactDOMServer from 'react-dom/server';
import { NAV_RESULT } from "../../constants/question";
import {QF_MULTIPLE} from "../../constants/question";
import ReactPixel from 'react-facebook-pixel';
import ReactGA from 'react-ga';




class Quiz extends Handler {
    /**
     * Обработчик события успешной загрузки конфига quiz-а
     * @param state
     * @param action
     * @returns {{quizConfig: (*|{}), question: number, dataLoaded: boolean}}
     */
    [types.AE_CONFIG_LOADED](state, action) {
        const data = action.data || {};
        const quizSettings = action.quizSettings || {};
        const hasUnlimitedPackage = action.hasUnlimitedPackage || undefined;

        let statrState =
            _.has(data, cnt.QF_INITIAL_STATE) && data[cnt.QF_INITIAL_STATE] === cnt.IS_QUESTION
                ? cnt.QS_FIRST_QUERY
                : cnt.QS_SLIDE;
        window["__currentLang__"] = data[cnt.QF_LANGUAGE];
        let additionalParams = {};

        //Обработка параметров из хештегов
        if (data[cnt.HASH_TAG_PARAMS]) {
            if (data[cnt.HASH_TAG_PARAMS][cnt.FAST_NAV]) {
                const newStartState = data[cnt.HASH_TAG_PARAMS][cnt.FAST_NAV];
                if ([cnt.QS_CONTACTS, cnt.QS_RESULT].indexOf(newStartState) > -1) {
                    statrState = newStartState;
                    if (data[cnt.HASH_TAG_PARAMS] && data[cnt.HASH_TAG_PARAMS][cnt.NAV_RESULT]) {
                        additionalParams[cnt.NAV_RESULT] = data[cnt.HASH_TAG_PARAMS][cnt.NAV_RESULT];
                    } else if (newStartState === cnt.QS_RESULT) {
                        additionalParams[cnt.NAV_RESULT] = 0;
                    }
                } else if (_.isNumber(parseInt(newStartState))) {
                    statrState =
                        newStartState > -1 && newStartState < data[cnt.QF_QUESTIONS].length
                            ? parseInt(newStartState)
                            : statrState;
                } else {
                    console.info("В параметре быстрой навигации передано невалидное значение.");
                }
            }
        }

        if (
            !_.isUndefined(data[cnt.QF_CONTACTS_LIST]) &&
            data[cnt.QF_CONTACTS_LIST].length &&
            !_.isUndefined(action["contacts"]) &&
            !_.isNull(action["contacts"])
        ) {
            data[cnt.QF_CONTACTS_LIST] = data[cnt.QF_CONTACTS_LIST].map(item => {
                if (action.contacts[item[0]]) {
                    item.push(action.contacts[item[0]]);
                }
                return item;
            });
        }
        return {
            ...state,
            quizConfig: data,
            quizSettings: quizSettings,
            hasUnlimitedPackage: hasUnlimitedPackage,
            inIFrame: inIframe(),
            quizId: action.id,
            question: statrState,
            dataLoaded: true,
            revision_id: action.revision_id,
            sendStartStat: parseInt(statrState) === 0,
            disableLogo: _.isUndefined(action.disableLogo) ? false : action.disableLogo,
            disableResult: _.isUndefined(action.disableResult) ? false : action.disableResult,
            refUrl: action.ref === "" ? location.href : action.ref,
            state: action.state || "",
            discountSign: data[cnt.RF_DISCOUNT_UNITS] || "%",
            discount: calcDiscount(data, []),
            additionalParams: additionalParams,
            roistatCookie: action.roistatCookie,
            has_contact_free_package: action.has_contact_free_package
        };
    }

    /**
     * Функция расчета следующего шага и заполенения истории переходов
     * @param question
     * @param answerHistory
     * @param quizConfig
     * @returns {{nextQuestion: number, answerHistory: *}}
     */
    next(question, answerHistory, quizConfig) {
        const questionList = quizConfig[cnt.QF_QUESTIONS];
        let nextQuestion = 0;

        let yaCounter = null;
        if (quizConfig && quizConfig[cnt.QF_METRICA_ID]) {
            try {
                yaCounter = new Ya.Metrika({ id: quizConfig[cnt.QF_METRICA_ID] });
            } catch (e) {}
        }
        if (quizConfig && quizConfig.fb_metrika) {
            try {
                ReactPixel.init(quizConfig.fb_metrika);
            } catch (e) {}

        }
        /*
        if (quizConfig && quizConfig.google_metrika) {
            try {
                ReactGA.initialize(quizConfig.google_metrika);
            } catch (e) {}

        }
        */
        const currentQuestion = questionList[question];
        let answer = null;

        if (question !== cnt.QS_SLIDE && _.isNumber(question)) {


            if (_.has(questionList[question], cnt.QF_VALUE) && !_.isEmpty(questionList[question][cnt.QF_VALUE])) {
                answer = currentQuestion[cnt.QF_VALUE][0]["id"];
                answer = currentQuestion[cnt.QF_ANSWERWS][answer];

                answerHistory.push(question);

                if (currentQuestion[cnt.QF_VALUE].length > 1) {
                    nextQuestion = question + 1;
                } else {
                    if (_.isUndefined(answer[cnt.QF_SKIP_TO]) || answer[cnt.QF_SKIP_TO] === cnt.SKIP_TO_NEXT) {
                        nextQuestion = question + 1;

                    } else {

                        nextQuestion = _.isNumber(answer[cnt.QF_SKIP_TO]) ? parseInt(answer[cnt.QF_SKIP_TO]) - 1 : answer[cnt.QF_SKIP_TO];
                        if (nextQuestion === cnt.QS_CONTACTS && quizConfig[cnt.QF_RESULT_BEFORE_CONTACTS]) {
                            nextQuestion = cnt.QS_RESULT;
                        }
                    }
                }
            } else {
                answer = currentQuestion[cnt.QF_ANSWERWS][0];

                if (!answer[cnt.CUSTOM]) {
                    answerHistory.push(question);
                }

                if (currentQuestion[cnt.QF_ANSWERWS].length === 1) {
                    if (!_.isUndefined(answer[cnt.QF_SKIP_TO]) && answer[cnt.QF_SKIP_TO] !== cnt.SKIP_TO_NEXT) {
                        nextQuestion = _.isNumber(answer[cnt.QF_SKIP_TO])
                            ? parseInt(answer[cnt.QF_SKIP_TO]) - 1
                            : answer[cnt.QF_SKIP_TO];
                    } else {

                            nextQuestion = question + 1;

                    }
                } else {
                    nextQuestion = question + 1;
                }
            }
            if (_.isNumber(nextQuestion) && nextQuestion >= questionList.length) {
                if (quizConfig[cnt.QF_REQUEST_CONTACTS]) {
                    nextQuestion = cnt.QS_CONTACTS;
                    if (yaCounter) {
                        yaCounter.reachGoal("ENQUIZ_CONTACT_FORM");
                    }
                    if (quizConfig.fb_metrika) {
                        ReactPixel.trackCustom("ENQUIZ_CONTACT_FORM");
                    }
                    /*
                    if (quizConfig.google_metrika) {
                        ReactGA.event({
                            category: 'enquiz',
                            action: 'ENQUIZ_CONTACT_FORM',
                        });
                    }
                    */
                    if (quizConfig.google_metrika && window.gtag) {
                        gtag('event', 'ENQUIZ_CONTACT_FORM', {'event_category': 'enquiz'});
                    }


                    if (quizConfig[cnt.QF_RESULT_BEFORE_CONTACTS]) {
                        nextQuestion = cnt.QS_RESULT;
                    }
                }
                else {
                    nextQuestion = cnt.QS_RESULT;
                }
            }
        } else if (question === cnt.QS_CONTACTS) {
            nextQuestion = cnt.QS_RESULT;
        } else if (question === cnt.QS_RESULT) {
            nextQuestion =  cnt.QS_CONTACTS;
        } else if (question === cnt.QS_RESULT && quizConfig[cnt.QF_RESULT_BEFORE_CONTACTS]) {
            nextQuestion = cnt.QS_CONTACTS;
        }
        if (question !== -1 && currentQuestion && currentQuestion.answers && currentQuestion.answers.some(ans => ans.is_correct === true)) {
            const rightAnswers = currentQuestion.answers.filter(ans => ans.is_correct === true);
            const isCurrentRight = rightAnswers.findIndex(ans => ans.answer_title === answer.answer_title);
            const getClassForAnswer = (ans, index) => {
                if (ans.is_correct) {
                    return 'green';
                } else if (!ans.is_correct && (currentQuestion.value.find(item => ans.answer_title === item.value) || currentQuestion.value.find(item => item.id === index))) {
                    return 'red';
                } else {
                    return '';
                }
            }
            const answersList = currentQuestion.answers.map((ans, index) => <div style={{ color: getClassForAnswer(ans, index), fontSize: '20px', padding: '5px' }}>{index +1}. {ans.answer_title}</div>);
            if (isCurrentRight !== -1 && rightAnswers.length === 1 && currentQuestion.value.length === 1) {
                Swal.fire({
                    title: currentQuestion.correct_text || __l("Правильно"),
                    html: `<div>${ReactDOMServer.renderToString(answersList)}</div>`,
                    icon: 'success',
                    heightAuto: false,
                    showCancelButton: false,
                    customClass: {
                        popup: 'popup-class',
                    },
                    confirmButtonColor: '#3085d6',
                    confirmButtonText: 'Ок'
                    }).then((result) => {
                    if (result.value) {
                        return {
                            nextQuestion: nextQuestion,
                            answerHistory: answerHistory
                        };
                    }
                    })
            } else if (isCurrentRight === -1 && rightAnswers.length === 1) {
                Swal.fire({
                    title: currentQuestion.incorrect_text || __l("Неправильно"),
                    html: `<div>${ReactDOMServer.renderToString(answersList)}</div>`,
                    icon: 'error',
                    heightAuto: false,
                    customClass: {
                        popup: 'popup-class',
                    },
                    showCancelButton: false,
                    confirmButtonColor: '#3085d6',
                    confirmButtonText: 'Ок'
                    }).then((result) => {
                        if (result.value) {
                            return {
                                nextQuestion: nextQuestion,
                                answerHistory: answerHistory
                            };
                        }
                    })
            } else {
                const isCurrentRightAnswers = currentQuestion.answers.filter((item, index) =>  item.is_correct && currentQuestion.value.find((ans) => index === ans.id));
                const isAllRight = (rightAnswers.length === isCurrentRightAnswers.length) && (isCurrentRightAnswers.length === currentQuestion.value.length);
                const getIcon = () => {
                    if  (isCurrentRight === -1) {
                        return 'error';
                    } else if (isAllRight) {
                        return 'success'
                    } else return 'warning';
                };

                const getTitle = () => {
                    if  (isCurrentRight === -1) {
                        return currentQuestion.incorrect_text || __l("Неправильно");
                    } else if (isAllRight) {
                        return currentQuestion.correct_text || __l("Правильно");
                    } else return __l("Частично правильно");
                };

                Swal.fire({
                    title: getTitle(),
                    html: `<div>${ReactDOMServer.renderToString(answersList)}</div>`,
                    icon: getIcon(),
                    showCancelButton: false,
                    heightAuto: false,
                    customClass: {
                        popup: 'popup-class',
                    },
                    confirmButtonColor: '#3085d6',
                    confirmButtonText: 'Ок'
                    }).then((result) => {
                        if (result.value) {
                            return {
                                nextQuestion: nextQuestion,
                                answerHistory: answerHistory
                            };
                        }
                    })
            }
        } else {
            return {
                nextQuestion: nextQuestion,
                answerHistory: answerHistory
            };
        }

        return {
            nextQuestion: nextQuestion,
            answerHistory: answerHistory
        };
    }

    /**
     * Следующий вопроc
     * @param state
     * @returns {{question: number, answerHistory: *}}
     */
    [types.AE_QNEXT](state, action) {
        const { question, answerHistory, quizConfig, sessionId, refUrl, roistatCookie } = state;
        const contacts = quizConfig[cnt.QF_CONTACTS_LIST];
        let progrtessData = null;
        let needSendProgress = false;
        let nextQuestion = question;
        let newAnswerHistory = answerHistory;
        let closedQuestion = state.closedQuestion;

        const res = this.next(question, answerHistory, quizConfig);

        if (question === cnt.QS_CONTACTS) {
            console.log("WE ARE AT CONTACTS FORM!");
            let contactsFill = true;
            let form = $("form.quiz-form__contacts");
            if (!quizConfig[cnt.QF_ALLOW_SKIP_CONTACTS]) {
                const canSkeep = contacts.map(contanct => {
                    if (contanct[1] === cnt.C_REQUIRED && !contanct[2] && _.isEmpty(contanct[2])) {
                        contactsFill = false;
                    }
                });
            }

            if(quizConfig[cnt.QF_AT_LEAST_ONE_CONTACT]) {
                const phone = _.find(contacts, item => {
                    return item[0] === "phone";
                });
                const format = phone.mask || "+. (...) ...-..-..";
                const pattern = getPattern(format);
                if (phone && phone[1] && phone[2] && form.length) {
                    const phoneValid = phone[2].match(pattern);
                    contactsFill = phoneValid;
                }
            }

            let email = _.find(contacts, item => {
                return item[0] === "email";
            });

            if (email && email[2] && email[2].length && form.length) {
                if (form[1]) {
                    contactsFill = form[1].reportValidity();
                } else {
                    contactsFill = form[0].reportValidity();
                }
            }
            if (contactsFill) {
                progrtessData = sendProgress(
                    cnt.QP_UNFINISHED,
                    sessionId,
                    refUrl,
                    state.revision_id,
                    state.quizId,
                    quizConfig,
                    _.last(res.answerHistory),
                    {},
                    null,
                    roistatCookie
                );
                needSendProgress = false;
                nextQuestion = res.nextQuestion;
                newAnswerHistory = res.answerHistory;
            } else {
                if (form.length) {
                    if (form[1]) {
                        form[1].reportValidity();
                    } else {
                        form[0].reportValidity();
                    }
                }
            }
        } else if (question === cnt.QS_SLIDE && !_.isNull(state.closedQuestion)) {
            nextQuestion = state.closedQuestion;
            newAnswerHistory = res.answerHistory;
            closedQuestion = null;
            progrtessData = sendProgress(
                cnt.QP_UNFINISHED,
                sessionId,
                refUrl,
                state.revision_id,
                state.quizId,
                quizConfig,
                _.last(res.answerHistory),
                {},
                null,
                roistatCookie
            );
            needSendProgress = true;
        } else {
            nextQuestion = res.nextQuestion;
            newAnswerHistory = res.answerHistory;
            progrtessData = sendProgress(
                cnt.QP_UNFINISHED,
                sessionId,
                refUrl,
                state.revision_id,
                state.quizId,
                quizConfig,
                _.last(res.answerHistory),
                {},
                null,
                roistatCookie
            );
            needSendProgress = true;
        }
        return {
            ...state,
            question: nextQuestion,
            prevQuestion: question,
            answerHistory: newAnswerHistory,
            progressData: progrtessData,
            needSendProgress: needSendProgress,
            sendStartStat: parseInt(nextQuestion) === 0,
            closedQuestion: closedQuestion,
            discount: calcDiscount(quizConfig, newAnswerHistory)
        };
    }

    /**
     * Предыдущий вопрос
     * @param state
     * @returns {{question: number, answerHistory: *}}
     */
    [types.AE_QPREV](state) {
        let history = _.cloneDeep(state.answerHistory);
        let prevQuery = 0;

        if (history.length) {
            prevQuery = history.pop();
        }

        if (prevQuery < 0) {
            prevQuery = 0;
        }
        return {
            ...state,
            question: prevQuery,
            answerHistory: history,
            discount: calcDiscount(_.cloneDeep(state.quizConfig), history)
        };
    }

    /**
     * Ответ на вопрос
     * @param state
     * @param action
     * @returns {*}
     */
    [types.AE_CHANGE](state, action) {
        const { question, answerHistory, quizConfig } = state;
        let newQuestion = question;
        let progressData = null;
        let needSendProgress = false;
        let currentQuestion = _.cloneDeep(quizConfig[cnt.QF_QUESTIONS][question]);
        const answer = currentQuestion[cnt.QF_ANSWERWS][action.id];

        switch (currentQuestion[cnt.QF_TYPE]) {
            case cnt.QT_OPTION_IMAGE:
            case cnt.QT_MOTIVATOR:
            case cnt.QT_OPTION:
                if (
                    currentQuestion[cnt.QF_MULTIPLE] &&
                    currentQuestion[cnt.QF_VALUE] &&
                    currentQuestion[cnt.QF_VALUE].length
                ) {
                    // Отдельная логика для работы с выпадающим меню
                    if (!currentQuestion.question_options_list) {
                        let value = _.filter(currentQuestion[cnt.QF_VALUE], item => item.id !== action.id);
                        if (action.value) {
                            value.push({
                                id: action.id,
                                value: action.value
                            });
                        }
                        currentQuestion[cnt.QF_VALUE] = _.orderBy(value, "id");
                    } else {
                        let values = currentQuestion.value;
                        const findIndex = currentQuestion[cnt.QF_VALUE].findIndex((item) => item.id === action.id);
                        if (findIndex === -1) {
                            values.push({
                                id: action.id,
                                value: action.value
                            });
                        } else {
                            values.splice(findIndex, 1);
                        }
                        currentQuestion[cnt.QF_VALUE] = _.orderBy(values, "id");
                    }

                } else {
                    currentQuestion[cnt.QF_VALUE] = [
                        {
                            id: action.id,
                            value: action.value
                        }
                    ];
                }
                break;
            case cnt.QT_FILE:
                let value = _.filter(currentQuestion[cnt.QF_VALUE], item => item.id !== action.id);
                if (action.value) {
                    value.push({
                        id: action.id,
                        value: action.value
                    });
                }
                currentQuestion[cnt.QF_VALUE] = _.orderBy(value, "id");
                break;
            default:
                currentQuestion[cnt.QF_VALUE] = [
                    {
                        id: action.id,
                        value: action.value
                    }
                ];
        }

        //удаляем историю с места этого вопроса если мы двигались назад
        let newHistory = _.cloneDeep(answerHistory);
        if (answerHistory.length && answerHistory.indexOf(question) > -1) {
            const answer = currentQuestion[cnt.QF_ANSWERWS][action.id];
            const pos = answerHistory.indexOf(question);
            if (pos !== answerHistory.length - 1) {
                const next = answer[cnt.QF_SKIP_TO] === cnt.SKIP_TO_NEXT ? question + 1 : answer[cnt.QF_SKIP_TO];
                if (next !== newHistory[pos + 1]) {
                    newHistory = _.slice(newHistory, 0, pos);
                }
            }
        }

        let newState = _.cloneDeep(quizConfig);
        newState[cnt.QF_QUESTIONS][question] = currentQuestion;

        if (
            [cnt.QT_OPTION_IMAGE, cnt.QT_OPTION, cnt.QT_MOTIVATOR].indexOf(currentQuestion[cnt.QF_TYPE]) > -1 &&
            !currentQuestion[cnt.QF_MULTIPLE] && !answer[cnt.CUSTOM]
        ) {
            const res = this.next(question, newHistory, newState);
            newQuestion = res.nextQuestion;
            newHistory = res.answerHistory;
            progressData = sendProgress(
                cnt.QP_UNFINISHED,
                state.sessionId,
                state.refUrl,
                state.revision_id,
                state.quizId,
                newState,
                question,
                {},
                null,
                state.roistatCookie
            );
            needSendProgress = true;
        }


        return {
            ...state,
            quizConfig: newState,
            question: newQuestion,
            answerHistory: newHistory,
            progressData: progressData,
            needSendProgress: needSendProgress,
            discount: calcDiscount(newState, newHistory)
        };
    }

    /**
     * Изменения контакта
     * @param state
     * @param action
     * @returns {{quizConfig: {[p: string]: *}}}
     */
    [types.AE_CHANGE_CONTACT](state, action) {
        const { quizConfig } = state;
        let contactsList = _.cloneDeep(quizConfig[cnt.QF_CONTACTS_LIST]);

        return {
            ...state,
            quizConfig: {
                ...quizConfig,
                [cnt.QF_CONTACTS_LIST]: contactsList.map(item => {
                    let newItem = _.clone(item);
                    if (item[0] === action.id) {
                        if (newItem.length === 2) {
                            newItem.push(action.value);
                            newItem.push(action.mask);
                        } else {
                            newItem[2] = action.value;
                        }
                        if (newItem.length === 4) {
                            newItem[3] = action.mask;
                        }
                    }
                    return newItem;
                })
            }
        };
    }

    /**
     * mouseHover над вариантом выбора
     * @param state
     * @param action
     * @returns {{hovered: *}}
     */
    [types.AE_ANSWER_HOVER](state, action) {
        return {
            ...state,
            hovered: action.id
        };
    }

    /**
     * mouseLeave
     * @param state
     * @returns {{hovered: null}}
     */
    [types.AE_ANSWER_LEAVE](state) {
        return {
            ...state,
            hovered: null
        };
    }

    /**
     * Отправляет данные о прогрессе выполнения квиза
     * @param state
     * @param action
     * @returns {{progressData: null, needSendProgress: boolean, sessionId: *}}
     */
    [types.AE_SENDED_PROGRESS](state, action) {
        return {
            ...state,
            progressData: null,
            needSendProgress: false,
            sessionId: state.sessionId === "" ? action.id : _.clone(state.sessionId)
        };
    }

    /**
     * Переключаем флаг чтоб избежать повторной отправки данных
     * @param state
     * @param action
     * @returns {{needSendProgress: boolean, resultSended: *}}
     */
    [types.AE_SEND_PROGRESS](state, action) {
        return {
            ...state,
            needSendProgress: false,
            resultSended: action.isResult
        };
    }

    /**
     * Отчечает что сообщение о старте опроса отправлено
     * @param state
     * @returns {{sendStartStat: boolean}}
     */
    [types.AE_START_SEND](state) {
        return {
            ...state,
            sendStartStat: false
        };
    }

    /**
     * Обработчик прогресса загрузки файла
     * @param state
     * @param action
     * @returns {{uploadPercent}}
     */
    [types.AE_UPLOAD_PROGRESS](state, action) {
        return {
            ...state,
            uploadPercent: action.percent
        };
    }

    /**
     * Удаление файла из списка (ответ типа "Файл")
     *
     * @param {*} state
     * @param {*} action
     */

    [types.AE_REMOVE_FILE](state, action) {
        const { question, quizConfig } = state;

        let currentQuestion = _.cloneDeep(quizConfig[cnt.QF_QUESTIONS][question]);
        currentQuestion[cnt.QF_VALUE].splice(action.index, 1);

        if (currentQuestion[cnt.QF_VALUE].length === 0) {
            currentQuestion[cnt.QF_VALUE] = undefined;
        }

        if (currentQuestion[cnt.QF_VALUE]) {
            currentQuestion[cnt.QF_VALUE].map((item, index) => item.id = index);
        }

        let newState = _.cloneDeep(quizConfig);
        newState[cnt.QF_QUESTIONS][question] = currentQuestion;

        return {
            ...state,
            quizConfig: newState,
        }
    }

    /**
     * Обработкиз события завершения загрузки файла
     * @param state
     * @param action
     * @returns {{uploadPercent: null, quizConfig: *, question: *, answerHistory: *, progressData: *}}
     */
    [types.AE_UPLOADED](state, action) {
        const { question, answerHistory, quizConfig } = state;
        let newQuestion = question;
        let progressData = null;
        let currentQuestion = _.cloneDeep(quizConfig[cnt.QF_QUESTIONS][question]);

        if (action.value.name === 'upload_error') {
            return {
                ...state
            }
        }

        const index = action.id ? action.id : 0;

        currentQuestion[cnt.QF_VALUE][index]["value"] = action.value;

        let newHistory = _.cloneDeep(answerHistory);
        if (answerHistory.length && answerHistory.indexOf(question) > -1) {
            const answer = currentQuestion[cnt.QF_ANSWERWS][index];
            const pos = answerHistory.indexOf(question);
            if (pos !== answerHistory.length - 1) {
                const next = answer[cnt.QF_SKIP_TO] === cnt.SKIP_TO_NEXT ? question + 1 : answer[cnt.QF_SKIP_TO];
                if (next !== newHistory[pos + 1]) {
                    newHistory = _.slice(newHistory, 0, pos);
                }
            }
        }

        let newState = _.cloneDeep(quizConfig);
        newState[cnt.QF_QUESTIONS][question] = currentQuestion;

        return {
            ...state,
            uploadPercent: null,
            quizConfig: newState,
            question: newQuestion,
            answerHistory: newHistory,
            progressData: progressData,
        };
    }

    /**
     * Обрабтчик события старта плавающего квиза
     * @param state
     * @returns {{willShow: boolean}}
     */
    [types.AE_SHOW](state) {
        return {
            ...state,
            willShow: true
        };
    }

    [types.AE_CHECK_RESULT](state, action) {
        return {
            ...state,
            extendedResult: action.extended
        };
    }

    [types.AE_COUNT_FILE](state, action) {
        return {
            ...state,
            fileCount: action.fileCount
        };
    }

    /**
     * Ставит маркер того что обработчик события открытия диалогоа запущен
     * @param state
     * @returns {{waitShowEvent: boolean}}
     */
    [types.AE_WAITSHOW](state) {
        return {
            ...state,
            waitShowEvent: true
        };
    }

    /**
     * Отмечаем статус ожидания закрытия диалога
     * @param state
     * @returns {{closeWaited: boolean}}
     */
    [types.AE_BID_CLOSE_WATING](state) {
        return {
            ...state,
            closeWaited: true
        };
    }

    /**
     * Переключаем отображения на обложку и запоминаем открытый вопрос чтоб потом продолжить с него
     * @param state
     * @returns {{closeWaited: boolean, closedQuestion: *, question: number}}
     */
    [types.AE_BID_CLOSE](state) {
        return {
            ...state,
            closeWaited: false,
            closedQuestion: _.clone(state.question),
            question: cnt.QS_SLIDE
        };
    }
}

export default Quiz;
