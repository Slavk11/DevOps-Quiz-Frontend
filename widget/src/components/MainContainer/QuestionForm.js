/**
 * Разметка окна с вопросом
 */

import React, { Component } from "react";
import PropTypes from "prop-types";
import _ from "lodash";
import controlsFactory from "../../tools/controlsFactory";
import QuizContaner from "../QuizContainer/QuizContaner";
import QuizHint from "../QuizHint/QuizHint";
import classNames from "classnames";
import QuizSpecialist from "../QuizSpecialist/QuizSpecialist";
import ReactHtmlParser from "react-html-parser";
import {
    IP_RIGHT_IMAGE,
    QF_ANSWER_DESCRIPTION,
    QF_ANSWER_IMAGE,
    QF_ANSWERWS,
    QF_DISCOUNT_INCREASE_BY,
    QF_DISCOUNT_INCREMENT,
    QF_DISCOUNT_VISIBLE,
    QF_DISCOUNT_VOLUME,
    QF_EXPERT_DESCRIPTION,
    QF_EXPERT_IMAGE,
    QF_EXPERT_NAME,
    QF_EXPERT_POSITION,
    QF_IMAGE_PLACEMENT,
    QF_QUESTION_DESCRIPTION,
    QF_QUESTION_TITLE,
    QF_QUESTION_IMAGE,
    QF_QUESTIONS,
    QF_QUIZ_DESCRIPTION,
    QF_QUIZ_TITLE,
    QF_SHOW_EXPERT,
    QF_TYPE,
    QT_OPTION_IMAGE,
    RESIZE_SERVER,
    QF_TEXT_COLOR,
    QF_VALUE,
    QF_ELEMENTS_COLOR,
    QF_CONTACTS_DETAILS,
    SLIDE_ANIMATION
} from "../../constants/question";

class QuestionForm extends Component {
    constructor(props) {
        super(props);

        this.onChangeHandler = this.onChangeHandler.bind(this);
        this.state = {
            controls: [],
            isFirstRender: true,
        }
    }

    static propTypes = {
        config: PropTypes.object.isRequired,
        question: PropTypes.number,
        onChange: PropTypes.func,
        fileUpload: PropTypes.func,
        removeFile: PropTypes.func,
        hovered: PropTypes.number,
        onHover: PropTypes.func,
        onLeave: PropTypes.func,
        count: PropTypes.number,
        percent: PropTypes.number,
        discountLabel: PropTypes.oneOfType([PropTypes.string, PropTypes.bool])
    };

    /*shouldComponentUpdate(nextProps) {
        if (nextProps.hovere !== this.props.hovered) {
            return false
        }
        console.log(nextProps, this.props);
        return true
    }*/

    componentDidMount() {
        const { config, question, hovered, operatorOnline, onHover, onLeave, percent, discountLabel, countFile, uploadFile, removeFile } = this.props;
        const { isFirstRender } = this.state;
        const currentQuestion = config[QF_QUESTIONS][question || 0];

        this.setState({
            controls: new controlsFactory(currentQuestion, this.onChangeHandler, onHover, onLeave, percent, question, countFile, uploadFile, removeFile, { backColor: config[QF_ELEMENTS_COLOR], fontColor: config[QF_TEXT_COLOR] })
        });
        if (operatorOnline) {
            this.setState({ isFirstRender: false });
        }
    }

    componentDidUpdate(prevProps, prevState) {
        const { config, question, hovered, onHover, onLeave, percent, discountLabel, countFile, uploadFile, removeFile } = this.props;
        const currentQuestion = config[QF_QUESTIONS][question || 0];
        if (prevProps.config[QF_QUESTIONS][question || 0][QF_VALUE] !== this.props.config[QF_QUESTIONS][question || 0][QF_VALUE]) {
            this.setState({ controls: new controlsFactory(currentQuestion, this.onChangeHandler, onHover, onLeave, percent, question, countFile, uploadFile, removeFile, { backColor: config[QF_ELEMENTS_COLOR], fontColor: config[QF_TEXT_COLOR] }) });
        }
    }

    onChangeHandler(id, value) {
        const { onChange, uploadFile, questionIsFile } = this.props;
        if (_.isFunction(onChange)) {
            onChange(id, value);
            if (questionIsFile && value) {
                uploadFile(value, id);
            }
        }
    }

    getHintBlock() {
        const { config, question, hovered } = this.props;
        const currentQuestion = config[QF_QUESTIONS][question] || {};
        let text = null;
        let image = null;

        if (!_.isNull(hovered)) {
            const hoveredAnswer = currentQuestion[QF_ANSWERWS][hovered] || {};
            text = hoveredAnswer[QF_ANSWER_DESCRIPTION] ? hoveredAnswer[QF_ANSWER_DESCRIPTION] : text;
            if (currentQuestion[QF_TYPE] === QT_OPTION_IMAGE) {
                image =
                    currentQuestion[QF_IMAGE_PLACEMENT] === IP_RIGHT_IMAGE && hoveredAnswer[QF_ANSWER_IMAGE]
                        ? hoveredAnswer[QF_ANSWER_IMAGE]
                        : image;
            } else {
                image = hoveredAnswer[QF_ANSWER_IMAGE] ? hoveredAnswer[QF_ANSWER_IMAGE] : image;
            }
        }

        image = image ? `${RESIZE_SERVER}/230x/${image}` : null;
        return text || image ? <QuizHint text={text} image={image} /> : null;
    }

    getSpecialistBlock() {
        const { config, discountLabel } = this.props;
        const { discount_title } = config;

        if (!config[QF_SHOW_EXPERT] && !config[QF_DISCOUNT_VISIBLE]) return null;

        return (
            <QuizSpecialist
                discountValue={discountLabel}
                image={config[QF_EXPERT_IMAGE]}
                name={config[QF_EXPERT_NAME]}
                role={config[QF_EXPERT_POSITION]}
                description={config[QF_EXPERT_DESCRIPTION]}
                discountVisible={config[QF_DISCOUNT_VISIBLE] && discountLabel}
                discountGrows={config[QF_DISCOUNT_INCREMENT]}
                specVisible={config[QF_SHOW_EXPERT]}
                discountTitle={discount_title}
            />
        );
    }

    getQuestionImageBlock() {
        const { config, question } = this.props;
        const currentQuestion = config[QF_QUESTIONS][question] || {};

        let image = null;
        image = currentQuestion[QF_QUESTION_IMAGE];
        // return image ? <QuizHint image={image} />: null;
        return null
    }

    render() {
        const { config, disableLogo, question, isMultiply, operatorOnline, hovered, isMandatory, onLeave, percent, discountLabel, countFile, uploadFile, removeFile, current, total, children } = this.props;
        const { isFirstRender } = this.state;

        const currentQuestion = config[QF_QUESTIONS][question || 0];
        let quizWidth = 9;
        const hintAnswer = this.getHintBlock();
        const spec = this.getSpecialistBlock();
        const imgQuestion = this.getQuestionImageBlock();
        const questionDescription = currentQuestion[QF_QUESTION_DESCRIPTION];
        const hoveredAnswer = currentQuestion[QF_ANSWERWS][hovered];
        const textHint = hoveredAnswer ? hoveredAnswer[QF_ANSWER_DESCRIPTION] : null;
        const isRightImage = currentQuestion[QF_IMAGE_PLACEMENT] === IP_RIGHT_IMAGE;

        const dataForMobileVersion = {
            imageSpecialist: config[QF_EXPERT_IMAGE],
            nameSpecialist: config[QF_EXPERT_NAME],
            roleSpecialist: config[QF_EXPERT_POSITION],
            questionDescription: questionDescription,
            imageQuestion: currentQuestion[QF_QUESTION_IMAGE],
            hintAnswer: hintAnswer,
            isShowSpecialist: config[QF_SHOW_EXPERT],
        };

        const dataForDiscountBlock = {
            discountVisiable: config[QF_DISCOUNT_VISIBLE],
            discountLabel: discountLabel,
            discountTitle: config.discount_title
        };

        const getStylesForHint = () => {
            if (config[QF_SHOW_EXPERT] && !imgQuestion) {
                return "95px"
            } else if (imgQuestion) {
                return "170px"
            } else return "385px";
        }

        const getStylesBlinkName = classNames("operator-online", {
            "operator-online__first-render": isFirstRender,
        });

        //quizWidth = hint || spec ? quizWidth - 3 : quizWidth;
        return (
            <div className="quiz__container">
                <QuizContaner
                    width={quizWidth}
                    rightPadding={imgQuestion || config[QF_SHOW_EXPERT] || questionDescription}
                    dataForMobileVersion={dataForMobileVersion}
                    title={config[QF_QUIZ_TITLE]}
                    question={currentQuestion[QF_QUESTION_TITLE]}
                    currentQuestion={currentQuestion}
                    dataForDiscountBlock={dataForDiscountBlock}
                    current={current}
                    total={total}
                    isMultiply={isMultiply}
                    isMandatory={isMandatory}
                    disableLogo={disableLogo}
                    slideAnimation={config[SLIDE_ANIMATION]}
                >
                    <div>
                        {this.state.controls}
                        {children}
                    </div>
                </QuizContaner>
                {imgQuestion && <div className="right-block__custom">
                    {imgQuestion || spec}
                    {questionDescription && <p className="hint__subtitle hint__subtitle-desktop"><span style={{ maxHeight: getStylesForHint() }}>{ReactHtmlParser(questionDescription)}</span></p>}
                    {operatorOnline && <div className={getStylesBlinkName}>Консультант подключен</div>}
                </div>}
            </div>
        );
    }
}

export default QuestionForm;
