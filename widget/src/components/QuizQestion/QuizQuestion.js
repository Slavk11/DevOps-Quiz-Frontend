/**
 * Блок с вопросом
 */

import React from "react";
import ReactHtmlParser from "react-html-parser";

const QuizQuestion = ({ children, subTitle, currentQuestion, title, isMultiply, isMandatory }) => {
    return (
        <div className="quiz__question-title">
            {currentQuestion && <span>{ReactHtmlParser(title)}</span>}
            <p id="quiz__question" className="quiz__question" key={"q_q_question"}>
                {ReactHtmlParser(children)}
            </p>
            {subTitle && <p className="quiz__prequestion">{ReactHtmlParser(subTitle)}</p>}
            <div className="custom-checkbox-multiply-container">
                {isMultiply && (
                    <div className="custom-checkbox-multiply-content">
                        <div className="custom-checkbox-multiply">
                            <span className="checkmark" />{" "}
                        </div>
                        <p className="quiz__question-title-multiply">{__l("Можно выбрать несколько")}</p>
                    </div>
                )}

                {isMandatory === false && (
                    <div className="custom-checkbox-multiply-content">
                        <img src={require("../../img/arrow-skip.png")} />
                        <p className="quiz__question-title-multiply">{__l("Можно пропустить")}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

module.exports = QuizQuestion;
