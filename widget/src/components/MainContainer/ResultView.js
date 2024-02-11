/**
 * Результат
 */

import React, { Component } from "react";
import PropTypes from "prop-types";
import Logo from "../Logo/QuizLogo";
import { calcResult, isFloat, sendMessage } from "../../tools/functions";
import QuizTitle from "../QuizTitle/QuizTitle";
import QuizResultExtended from "./QuizResultExtended";
import Button from "../Button/Button";
import _ from "lodash";
import {
    QF_ANSWER_FACTOR,
    QF_ANSWER_FACTOR_DEFAULT,
    QF_ANSWERWS,
    QF_DISABLE_LOGO,
    QF_DISCOUNT_INCREASE_BY,
    QF_DISCOUNT_INCREMENT,
    QF_DISCOUNT_VISIBLE,
    QF_DISCOUNT_VOLUME,
    QF_MAX,
    QF_MIN,
    QF_QUESTIONS,
    QF_QUIZ_RESULT_TEXT,
    QF_QUIZ_TITLE,
    QF_RESULT_DESCRIPTION,
    QF_RESULT_IMAGE,
    QF_RESULT_KIND,
    QF_RESULT_TEXT,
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
    RESIZE_SERVER,
    RT_FIXED,
    RT_MIXED,
    RT_COMPUTED,
    RT_LINK,
    RT_TEXT,
    QF_METRICA_ID,
    QT_MOTIVATOR,
    RT_FORCE_DISABLE_RESULTS,
    CONDITIONS,
    LESS_THEN,
    GREAT_THEN,
    RANGE,
    CN_TYPE,
    CN_VALUE,
    CN_MIN,
    CN_MAX,
    QF_BACKGROUND_IMAGE,
    QF_BACKGROUND_COLOR,
    QF_TEXT_COLOR,
    QF_EXTENDED,
    DISPLAY_CONDITION,
    DC_MAX,
    DC_MIN,
    QF_RESULT_BINDING,
    DC_VALUE,
    QS_CONTACTS
} from "../../constants/question";
import { Parser } from "expr-eval";
import ReactHtmlParser from "react-html-parser";
import { sendProgress } from "../../tools/functions";
import cn from "classnames";
import ReactPixel from "react-facebook-pixel";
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

class ResultView extends Component {
    static propTypes = {
        config: PropTypes.object.isRequired,
        count: PropTypes.number,
        history: PropTypes.array,
        revision_id: PropTypes.string,
        quizId: PropTypes.string,
        loadConfig: PropTypes.func,
        inIFrame: PropTypes.bool,
        sessionId: PropTypes.string,
        sendProgressAction: PropTypes.func,
        sended: PropTypes.bool,
        refUrl: PropTypes.string,
        roistatCookie: PropTypes.string,
        disableLogo: PropTypes.bool,
        disableResult: PropTypes.bool,
        fastNav: PropTypes.number,
        discountLabel: PropTypes.oneOfType([PropTypes.string, PropTypes.bool, PropTypes.number]),
        has_contact_free_package: PropTypes.bool,
        hasUnlimitedPackage: PropTypes.bool,
        results_before_contacts: PropTypes.bool,
        answerHistory: PropTypes.array
    };

    getParsedDelay = (res = {}) => {
        let delay = res[QF_RESULT_DELAY] || '0'
    
        delay = delay.replace(',', '.')
        delay = delay * 1000
    
        return isNaN(delay) ? 0 : delay
    }

    render() {
        const {
            config,
            count,
            history,
            quizId,
            revision_id,
            inIFrame,
            sessionId,
            sendProgressAction,
            sended,
            refUrl,
            roistatCookie,
            disableLogo,
            disableResult,
            fastNav,
            discountLabel,
            checkResult,
            has_contact_free_package,
            answerHistory,
            actions,
            prevQuestion,
            loadConfig,
            hasUnlimitedPackage,
        } = this.props;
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
            } catch (e) {}
        }
        if (config && config.fb_metrika) {
            try {
                ReactPixel.init(config.fb_metrika);
            } catch (e) {}
        }
        /*
        if (config && config.google_metrika) {
            try {
                ReactGA.initialize(config.google_metrika);
            } catch (e) {}
        }
        */
        if (prevQuestion === QS_CONTACTS && config.results_before_contacts && config[QF_RESULTS_TYPE] === RT_COMPUTED) {
            title = "";
            if (config.language === "ru") {
                subTitle = "Cпасибо!";
            } else {
                subTitle = "Thanks!";
            }
        } else if (prevQuestion === QS_CONTACTS && config.results_before_contacts) {
            title = config[QF_QUIZ_RESULT_TEXT];
            subTitle = config[QF_RESULT_DESCRIPTION];
        } else {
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
                        return (
                            <div>
                                <h1 style={{ margin: "25vh 0" }}>
                                    Ошибка: проверьте формулу, результат не может быть посчитан
                                </h1>
                            </div>
                        );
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
                title =
                    "Результат скрыт(в том числе и для посетителей), поскольку не подключен пакет PRO для данного типа квизов.";
            }
            if (prevQuestion === QS_CONTACTS) {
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
                            [QF_RESULT_VALUE]: title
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
                        category: "enquiz",
                        action: "ENQUIZ_RESULT"
                    });
                }
                */
                if (config.google_metrika && window.gtag) {
                    gtag('event', 'ENQUIZ_RESULT', {'event_category': 'enquiz'});
                }
            } else if (!config.results_before_contacts) {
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
                            [QF_RESULT_VALUE]: title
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
                        category: "enquiz",
                        action: "ENQUIZ_RESULT"
                    });
                }
                */
                if (config.google_metrika && window.gtag) {
                    gtag('event', 'ENQUIZ_RESULT', {'event_category': 'enquiz'});
                }
            }
        }

        const contanerClasses = cn([
            "column__left",
            `col-12`,
            `col-md-12`,
            "d-flex",
            "flex-column",
            "justify-content-between"
        ]);
        let currentStep, id, answer;
        let isAnswer = false;

        // Проверка на то, что у выбранного варианта ответа есть быстрый переход к результатам
        try {
            currentStep = answerHistory.length - 1 || 0;
            id = config.questions[currentStep].value[0].id;
            answer = config.questions[currentStep].answers[id];
        } catch (e) {
            isAnswer = true;
        }

        if ((!has_contact_free_package || !hasUnlimitedPackage) && config.results_before_contacts) {
            return (
                <div className="quiz__container">
                    <div className={contanerClasses}>
                        <QuizTitle>Результат скрыт</QuizTitle>
                        <div>
                            Показ результата до формы контактов возможен только при наличии безлимитного пакета или
                            пакета PRO
                        </div>
                    </div>
                    <div className="col d-flex justify-content-end">
                        <div className="semi-vh" />
                        {disableLogo ? null : <Logo />}
                    </div>
                </div>
            );
        }
        if (
            disableResult ||
            (!isAnswer && answer.skip_to === "result" && answer[QF_RESULT_BINDING] && !has_contact_free_package)
        ) {
            return (
                <div className="quiz__container">
                    <div className={contanerClasses}>
                        <QuizTitle>Результат скрыт</QuizTitle>
                        <div>
                            Результат скрыт, поскольку не подключен пакет PRO или Безлимитный для данного типа квизов.
                        </div>
                    </div>
                    <div className="col d-flex justify-content-end">
                        <div className="semi-vh" />
                        {disableLogo ? null : <Logo />}
                    </div>
                </div>
            );
        } else {
            // Проверка и переход, если результат "Расширенный"
            if (quizResult) {
                const hasResult = quizResult[QF_RESULT_KIND] === QF_EXTENDED;
                checkResult(hasResult);

                if (hasResult) {
                    const buttonNext = (
                        <Button direction={"next right-align "} disabled={false} click={() => actions.next()}>
                            {config.contacts_button_text}
                        </Button>
                    );

                    return (
                        <div className="quiz-result-view">
                            <QuizResultExtended
                                title={title}
                                description={subTitle}
                                resultImage={quizResult[QF_RESULT_IMAGE]}
                                backgroundImage={quizResult[QF_BACKGROUND_IMAGE]}
                                backgroundColor={quizResult[QF_BACKGROUND_COLOR]}
                                textColor={quizResult[QF_TEXT_COLOR]}
                                disableLogo={disableLogo}
                                buttonNext={
                                    config.results_before_contacts && prevQuestion !== QS_CONTACTS ? buttonNext : null
                                }
                            />
                            {!disableLogo && (
                                <div className="logo-motivator">
                                    <p>{__l("Сделано в сервисе")}</p>{" "}
                                    <a href={"https://enquiz.io"} target={"_blank"}>
                                        <img src={require("../../img/quiz-footer-logo-dark.png")} />
                                    </a>
                                </div>
                            )}
                        </div>
                    );
                }
            }
            const isHasImage = !!image && typeof image === 'string'
            return (
                <div className="quiz__container">
                    <div className="quiz__result">
                        <QuizTitle>{config[QF_QUIZ_TITLE]}</QuizTitle>
                        <div className="quiz__result-body">
                            {isHasImage ? (
                                <img className={"result_image"} src={`${RESIZE_SERVER}/x500/${image.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}`} alt="" />
                            ) : null}
                            <div className="quiz__result-body-title-side">
                                {/* <div className="quiz__result-body-title-side-mark">
                                    <img src={require('../../img/check-mark.svg')} alt="check-mark"/>
                                </div> */}
                                <div className="quiz__result-body-title">
                                    <h2 className="quiz__question">{ReactHtmlParser(title)}</h2>
                                    {subTitle ? (
                                        <div className={"quiz__rezult_description"}>
                                            {<p>{ReactHtmlParser(subTitle)}</p>}
                                        </div>
                                    ) : null}
                                </div>
                                {config.results_before_contacts &&
                                    prevQuestion !== QS_CONTACTS && (
                                        <Button
                                            direction={"next right-align "}
                                            disabled={false}
                                            click={() => actions.next()}
                                        >
                                            {config.contacts_button_text}
                                        </Button>
                                    )}
                            </div>
                        </div>
                    </div>
                    <div className="quiz__result-footer">
                        <div className="quiz__result-footer-content" style={{ width: !disableLogo ? "100%" : "60%" }}>
                            {disableLogo ? null : <Logo />}
                            <button type="button" onClick={() => loadConfig()} className="quiz__result-repeat">
                                {__l("Повторить тест")}
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
    }
}

export default ResultView;
