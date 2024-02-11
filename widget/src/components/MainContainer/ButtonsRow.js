/**
 * Строка с кнопками прогрессбаром и логотипом под вопросом
 */

import React, { Component } from "react";
import PropTypes from "prop-types";
import _ from "lodash";
import ProgressBar from "../ProgressBar/ProgressBar";
import Button from "../Button/Button";
import QuizLogo from "../Logo/QuizLogo";
import { QF_QUESTIONS, QF_QUESTION_IMAGE, BUTTON_ANIMATION } from "../../constants/question";
import ReactHtmlParser from "react-html-parser";

class ButtonsRow extends Component {
    static propTypes = {
        current: PropTypes.number,
        total: PropTypes.number,
        prev: PropTypes.func,
        next: PropTypes.func,
        disableNext: PropTypes.bool,
        disableLogo: PropTypes.bool
    };

    nextHandler = () => {
        const { disableNext, next } = this.props;

        if (!disableNext && _.isFunction(next)) {
            next();
        }
    }

    prevHandler = () => {
        const { current, prev } = this.props;

        if (current > 0 && _.isFunction(prev)) {
            prev();
        }
    }

    getQuestionImageBlock() {
        const { quizConfig, current } = this.props;
        const currentQuestion = quizConfig[QF_QUESTIONS][current] || {};

        let image = null;
        image = currentQuestion[QF_QUESTION_IMAGE];
        return image;
    }

    getNormal() {
        const { total, current, disableNext, disableLogo, quizConfig, dataForDiscountBlock } = this.props;
        let discountBlock = null;

        if (dataForDiscountBlock) {
            let { discountVisiable, discountLabel, discountTitle } = dataForDiscountBlock;
            discountLabel = discountLabel && typeof discountLabel === "string" && discountLabel.replace(" ", "");

            discountBlock =
                dataForDiscountBlock && discountVisiable && discountLabel ? (
                    <div className="discount__wrapper bottom d-flex justify-content-between flex-wrap">
                        <p className="discount__heading  d-flex justify-content-center align-items-center mobile-discount">
                            <span>
                                {discountTitle && discountTitle.toLowerCase() !== "скидка"
                                    ? discountTitle
                                    : ReactHtmlParser(__l("Cкидка  "))}
                            </span>
                            <span>{`: ${discountLabel}`}</span>
                        </p>
                    </div>
                ) : null;
        }

        return (
            <div key={"normal_row"} className={`desktop quiz__footer`}>
                {!disableLogo && (
                    <div className="quiz__footer-logo">
                        {" "}
                        <QuizLogo />
                    </div>
                )}
                <div className="navigation">
                    <div className="navigation__buttons">
                        {discountBlock && <div className="quiz__discount bottom">{discountBlock}</div>}
                        <Button
                            disabled={current === 0}
                            click={this.prevHandler}
                            class_name=" prev"
                        >
                            {__l("Назад")}
                        </Button>
                        <React.Fragment>
                            <Button
                                disabled={disableNext || false}
                                click={this.nextHandler}
                                class_name=" next"
                                buttonAnimation={quizConfig[BUTTON_ANIMATION]}
                            >
                                {__l("Далее")}
                            </Button>

                            {/*<p className="next-title-enter">{__l("или нажмите Enter")}</p>*/}
                        </React.Fragment>
                    </div>
                </div>
            </div>
        );
    }

    render() {
        return this.getNormal();
    }
}

export default ButtonsRow;
