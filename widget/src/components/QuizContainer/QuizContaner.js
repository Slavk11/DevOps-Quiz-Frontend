/**
 * Блок с заголовком и вопросом
 */

import React, { Component } from "react";
import QuizTitle from "../QuizTitle/QuizTitle";
import QuizQestion from "../QuizQestion/QuizQuestion";
import cn from "classnames";
import $ from "jquery";
import ReactHtmlParser from "react-html-parser";
import { RESIZE_SERVER } from "../../constants/question";
import { Tooltip } from "react-tippy";

class QuizContaner extends Component {
    constructor(props) {
        super(props);
        this.tooltipRef = React.createRef();

        this.state = {
            height: "80%",
            showTooltip: false
        };
    }
    componentDidMount() {
        const { dataForMobileVersion } = this.props;
        const { questionDescription, imageQuestion, isShowSpecialist } = dataForMobileVersion || {};
        const isTopBlock = isShowSpecialist || imageQuestion || questionDescription;

        const offsetTop = $("#quiz__title").offset();
        const height = $("#quiz__title").height();
        const fullHeight = $("body").height();
        let result;
        if (offsetTop) {
            let totalHeight = 0;
            $("#quiz__title")
                .children()
                .each(function() {
                    totalHeight = totalHeight + $(this).outerHeight(true);
                });

            let resultHeight = isTopBlock ? 130 + height + 70 : 70 + height + 70;
            resultHeight = isTopBlock ? resultHeight + 60 : resultHeight;

            result = fullHeight - resultHeight;
            if (result <= 0) {
                result = "72%";
            } else result = `${result}px`;
            this.setState({ height: result });
        }

        document.addEventListener("mousedown", this.handleClickOutside);

        const toolTip = document.querySelector(".custom-tooltip");
        const toolTipText = document.querySelector(".custom-tooltip > p");
        const messagesBlock = document.querySelector(".get-message");
        if (toolTip && toolTipText && toolTip.offsetHeight >= toolTipText.offsetHeight + 2 && messagesBlock) {
            messagesBlock.style.display = "none";
        }
    }

    componentDidUpdate() {
        // if (window.innerWidth < 768 && !this.props.isContacts) {
        //     setTimeout(() => {
        //         const mobileWrapper = $(".quiz-custom-content-base");
        //         if (mobileWrapper[0] && mobileWrapper[0].scrollHeight > mobileWrapper[0].offsetHeight) {
        //             console.dir(mobileWrapper, "mobileWrapper");
        //             mobileWrapper[0].style.boxShadow = `0px -300px 300px -300px #00000060 inset`;
        //         }
        //     }, 100);
        // }
    }

    componentWillUnmount() {
        document.removeEventListener("mousedown", this.handleClickOutside);
    }

    handleClickOutside = event => {
        // if (this.tooltipRef && this.tooltipRef.current && !this.tooltipRef.current.contains(event.target)) {
        //     this.setState({ showTooltip: false });
        // }
    };

    render() {
        const {
            rightPadding,
            dataForDiscountBlock,
            subTitle,
            errorForm,
            width,
            title,
            question,
            children,
            currentQuestion,
            dataForMobileVersion,
            isContacts,
            current,
            total,
            isMultiply,
            isMandatory,
            disableLogo,
            slideAnimation
        } = this.props;
        const { height, showTooltip } = this.state;
        const {
            imageSpecialist,
            nameSpecialist,
            roleSpecialist,
            questionDescription,
            imageQuestion,
            isShowSpecialist
        } =
            dataForMobileVersion || {};
        const { discountLabel } = dataForDiscountBlock || {};
        const question_description = currentQuestion && currentQuestion.question_description;
        const quizQuestionClasses = cn("quiz__question-block", {
            "quiz__question-block": rightPadding
        });

        const childs = children.props.children;
        const content = childs.length ? childs[0] : childs;
        const navigation = childs.length ? children.props.children[1] : null;
        const isHasImageQuestion = !!imageQuestion && typeof imageQuestion === "string";
        const isHasImageSpecialist = !!imageSpecialist && typeof imageSpecialist === "string";

        return (
            <div className="quiz-custom-content">
                <div className={`quiz-custom-content-base ${isContacts ? "is-contact-form" : ""}`}>
                    <div className="quiz-custom-content-base_title-container">
                        <span className="quiz-custom-content-base_title">{title}</span>
                        <QuizTitle
                            dataForDiscountBlock={dataForDiscountBlock}
                            current={current}
                            total={total}
                            isShowSale={false}
                            isShowDiscountBlock={isContacts}
                        >
                            {title}
                        </QuizTitle>
                    </div>
                    <div
                        className={`animate__animated animate__${slideAnimation} ${quizQuestionClasses} ${
                            isContacts ? "block-contact" : ""
                        }`}
                    >
                        <div id="quiz__title" className="quiz__title--mobile">
                            <QuizQestion
                                currentQuestion={currentQuestion}
                                subTitle={subTitle}
                                title={title}
                                isMultiply={isMultiply}
                                isMandatory={isMandatory}
                            >
                                {question}
                            </QuizQestion>
                        </div>
                        {errorForm && (
                            <div className="quiz-form__contacts-error">
                                <i className="fas fa-times" />
                                <div className="quiz-form__contacts-error-text">{errorForm}</div>
                            </div>
                        )}
                        <div
                            className={`wrapper__form-mobile ${
                                imageQuestion ? "with-img" : current === undefined ? "contacts-wrapper" : ""
                            }`}
                        >
                            {isHasImageQuestion && (
                                <div className="quest-image">
                                    <img
                                        src={imageQuestion.replace(
                                            "s3-eu-west-2.amazonaws.com",
                                            "storage.yandexcloud.net"
                                        )}
                                        alt="quest image"
                                    />
                                </div>
                            )}
                            {content}
                        </div>
                        {(isShowSpecialist || question_description) && (
                            <div className={`right-side mobile ${showTooltip ? "active" : ""}`}>
                                <div className={"specialist-side " + (showTooltip ? "specialist-side-active" : "")}>
                                    {isShowSpecialist &&
                                        isHasImageSpecialist && (
                                            <div
                                                className="specialist-image"
                                                style={{
                                                    backgroundImage: `url(${imageSpecialist.replace(
                                                        "s3-eu-west-2.amazonaws.com",
                                                        "storage.yandexcloud.net"
                                                    )})`
                                                }}
                                            />
                                        )}
                                    <div>
                                        {isShowSpecialist && nameSpecialist && <p>{nameSpecialist}</p>}
                                        {isShowSpecialist && roleSpecialist && <span>{roleSpecialist}</span>}
                                        <div
                                            className={"custom-tooltip " + (showTooltip ? "active" : "")}
                                            ref={this.tooltipRef}
                                        >
                                            <p>{questionDescription}</p>
                                        </div>
                                    </div>
                                </div>
                                {questionDescription && (
                                    <span
                                        onClick={() => this.setState({ showTooltip: !showTooltip })}
                                        className="get-message"
                                    >
                                        <img src={require("../../img/next.svg")} />
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                    {navigation}
                </div>
                {(isShowSpecialist || question_description || (dataForDiscountBlock && discountLabel)) &&
                    !isContacts && (
                        <div className="right-side">
                            {dataForDiscountBlock && (
                                <QuizTitle
                                    dataForDiscountBlock={dataForDiscountBlock}
                                    current={current}
                                    total={total}
                                    isShowSale={true}
                                >
                                    {"aa"}
                                </QuizTitle>
                            )}
                            {(isShowSpecialist || question_description) && (
                                <div className="specialist-side">
                                    <div className="specialist-side-name">
                                        {isShowSpecialist &&
                                            isHasImageSpecialist && (
                                                <div
                                                    className="specialist-image"
                                                    style={{
                                                        backgroundImage: `url(${imageSpecialist.replace(
                                                            "s3-eu-west-2.amazonaws.com",
                                                            "storage.yandexcloud.net"
                                                        )})`
                                                    }}
                                                />
                                            )}
                                        <div>
                                            {isShowSpecialist &&
                                                nameSpecialist && (
                                                    <div>{nameSpecialist.split(" ").map(text => <p>{text}</p>)}</div>
                                                )}
                                            {isShowSpecialist && roleSpecialist && <span>{roleSpecialist}</span>}
                                        </div>
                                    </div>
                                    {questionDescription && (
                                        <div className="specialist-role">
                                            <span>{questionDescription}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                {isContacts && (
                    <div className="subdivtext-logo">
                        {!disableLogo && (
                            <div className="logo-motivator">
                                <p>{__l("Сделано в сервисе")}</p>{" "}
                                <a href={"https://enquiz.io"} target={"_blank"}>
                                    <img src={require("../../img/quiz-footer-logo-dark.png")} />{" "}
                                </a>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    }
}

export default QuizContaner;
