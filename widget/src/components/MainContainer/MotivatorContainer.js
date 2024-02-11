import React, { Component } from "react";
import pt from "prop-types";
import _ from "lodash";
import {
    QF_AUTO_TIME,
    QF_BACKGROUND_COLOR,
    QF_BUTTON_COLOR,
    QF_QUESTION_DESCRIPTION,
    QF_QUESTION_SIDE_IMAGE,
    QF_QUESTION_TITLE,
    QF_QUESTIONS,
    QF_TEXT_COLOR,
    RESIZE_SERVER,
    QF_QUESTION_BACKGROUND_IMAGE,
    SLIDE_ANIMATION
} from "../../constants/question";
import factory from "../../tools/controlsFactory";
import { getMotivatorButtonColors } from "../../tools/functions";
import Logo from "../../img/quiz-footer-logo.svg";
import ReactHtmlParser from "react-html-parser";

class MotivatorContainer extends Component {
    static propTypes = {
        config: pt.object,
        onChange: pt.func,
        question: pt.number,
        onNext: pt.func,
        onPrev: pt.func,
        disableLogo: pt.bool
    };

    state = {
        timer: null,
        counter: 0
    };

    componentDidMount() {
        const questionConfig = this.props.config[QF_QUESTIONS][this.props.question];

        if (!_.isUndefined(questionConfig[QF_AUTO_TIME]) && !_.isEmpty(questionConfig[QF_AUTO_TIME])) {
            let timer = setInterval(() => {
                this.tick.call(this);
            }, 1000);
            this.setState({ timer: timer });
        }
    }

    componentWillUnmount() {
        if (this.state.timer) {
            clearInterval(this.state.timer);
        }
    }

    tick() {
        const questionConfig = this.props.config[QF_QUESTIONS][this.props.question];
        const newVal = this.state.counter + 1;
        if (parseInt(newVal) >= parseInt(questionConfig[QF_AUTO_TIME])) {
            clearInterval(this.state.timer);
            if (_.isFunction(this.props.onNext())) {
                this.props.onNext();
            }
        } else {
            this.setState({
                counter: newVal
            });
        }
    }

    render() {
        const { config, onChange, question, onNext, onPrev, disableLogo, isMultiply } = this.props;
        const { counter } = this.state;
        let timerStrTpl = null;
        const questionConfig = config[QF_QUESTIONS][question];
        const colors = getMotivatorButtonColors(questionConfig[QF_BUTTON_COLOR]);
        const image = questionConfig[QF_QUESTION_SIDE_IMAGE];
        const isHasImage = !!image && typeof image === "string";

        let out = [];

        out.push(
            <style key={"customMotivatorStyles"}>{`
        .motivator-header:before{
            background-image: ${
                isHasImage
                    ? `url(${RESIZE_SERVER}/285x/${questionConfig[QF_QUESTION_SIDE_IMAGE].replace(
                          "s3-eu-west-2.amazonaws.com",
                          "storage.yandexcloud.net"
                      )})`
                    : "none"
            };
        }

        .motivator .motivator-header {
            color: ${questionConfig[QF_TEXT_COLOR] || "inherit"};
            border-radius: 8px;
        }
        .motivator .motivator-timer {
            color: ${questionConfig[QF_TEXT_COLOR] || "inherit"};
        }
        // .motivator-button > label{
        //     background-color: ${colors.bgColor};
        //     color: ${colors.textColor};
        //     background: rgba(255,255,255,0.5);
        // }
        .motivator-button > button
        {
            background-color: ${colors.additionalBgColor};
            color: ${colors.additionalTextColor};
        }

        .main-section {
            display: flex; align-items: center;
        }

        body{
            background-color: ${questionConfig[QF_BACKGROUND_COLOR]} !important;
            height: 100vh;
        }

        `}</style>
        );
        if (!questionConfig[QF_QUESTION_SIDE_IMAGE]) {
            out.push(
                <style key={"customMotivatorStyles2"}>{`
                .motivator-header::before { display: none }
                `}</style>
            );
        }

        if (!_.isUndefined(questionConfig[QF_AUTO_TIME]) && !_.isEmpty(questionConfig[QF_AUTO_TIME])) {
            timerStrTpl = _.template(__l("Автопереход через <%= time %> сек."));
        }
        out.push(
            <div className="motivator-main-container">
                {/* <div className="fixed-hover"></div> */}
                <div
                    className={`container motivator animate__animated animate__${config[SLIDE_ANIMATION]}`}
                    key={"motivatorContent"}
                >
                    {(questionConfig[QF_QUESTION_TITLE] || questionConfig[QF_QUESTION_DESCRIPTION]) && (
                        <div
                            className={
                                "motivator-header " +
                                (questionConfig[QF_QUESTION_BACKGROUND_IMAGE] ? "subdivtext_motivator" : "")
                            }
                        >
                            <div className="motivator-result-description">
                                <p className={`motivator-title ${timerStrTpl ? "with-timer" : ""}`}>
                                    {questionConfig[QF_QUESTION_TITLE]}
                                </p>
                                {isMultiply && (
                                    <div className="custom-checkbox-multiply-content">
                                        <div className="custom-checkbox-multiply">
                                            <span className="checkmark" />{" "}
                                        </div>
                                        <p className="quiz__question-title-multiply">
                                            {__l("Можно выбрать несколько")}
                                        </p>
                                    </div>
                                )}
                                {questionConfig[QF_QUESTION_DESCRIPTION] && (
                                    <div className="header-parser">
                                        {ReactHtmlParser(questionConfig[QF_QUESTION_DESCRIPTION])}
                                    </div>
                                )}
                            </div>
                            {timerStrTpl && (
                                <div className="motivator-timer">
                                    {timerStrTpl({
                                        time: parseInt(questionConfig[QF_AUTO_TIME]) - parseInt(counter)
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                    <div className="motivator-answers-content" style={{ paddingBottom: "14px", position: "relative" }}>
                        <div className="motivator-answers">
                            {new factory(questionConfig, onChange, onNext, onPrev, null, question)}
                        </div>
                    </div>
                    {!disableLogo && (
                        <div className="subdivtext-logo">
                            <div className="logo-motivator">
                                <p>{__l("Сделано в сервисе")}</p>{" "}
                                <a href={"https://enquiz.io"} target={"_blank"}>
                                    <img src={require("../../img/quiz-footer-logo-dark.png")} />{" "}
                                </a>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
        return out;
    }
}

export default MotivatorContainer;
