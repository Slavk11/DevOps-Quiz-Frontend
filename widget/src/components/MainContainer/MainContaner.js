import React, { Component } from "react";
import { bindActionCreators } from "redux";
import { connect } from "react-redux";
import _ from "lodash";
import cn from "classnames";
import * as QuizActions from "../../actions/QuizActions";
import Container from "./Container";
import Loader from "react-loaders";
import Cover from "../Cover/Cover";
import * as cnt from "../../constants/question";
import QuestionForm from "./QuestionForm";
import ButtonRow from "./ButtonsRow";
import ContactsForm from "./ContactsForm";
import ResultView from "./ResultView";
import {
    QF_ALLOW_SKIP_CONTACTS,
    QT_FILE,
    QF_DISABLE_LOGO,
    QF_TYPE,
    QT_OPTION,
    QT_OPTION_IMAGE,
    QF_SHOW_RESULTS,
    QP_UNFINISHED,
    RCP_URL,
    QF_DISCOUNT_VISIBLE,
    QF_QUIZ_TITLE,
    QF_SHOW_CONTACT_INFO,
    QF_COMPANY_NAME,
    QF_DESCRIPTION_ACTIVITY,
    QF_COMPANY_PHONE,
    QF_OPENING_HOURS,
    QF_PLACE_AT_BOTTOM
} from "../../constants/question";
import { BUILDINDIALOG, EMBEDDED } from "../../constants/loader";
import MotivatorContainer from "./MotivatorContainer";
import CoverSideImage from "../Cover/CoverSideImage";
import calculateResult from "../../tools/calculateResult";
import ReactPixel from "react-facebook-pixel";
import ReactGA from "react-ga";
import ChatContainer from "./ChatContainer/ChatContainer";
import { sendProgress } from "../../tools/functions";
import $ from "jquery";
import * as types from "../../constants/actionTypes";
import { getToken } from "../../actions/QuizActions";
import QuizTitle from "../QuizTitle/QuizTitle";
import { SystemMessage } from "./ChatContainer/components/SystemMessage";
import Check from "../../img/check.svg";
import { hexToRgb } from "../../tools/functions";

let webSocket;
let timeForWaiting = 10;

class MainContainer extends Component {
    constructor(props) {
        super(props);

        this.state = {
            chatTaken: true,
            operatorOnline: false,
            countDownId: 0,
            time: 10,
            messageHistoryPreload: [],
            webSocket: null
        };
    }
    /**
     * Добавление к кастомным стилям !important;
     * @return styles with important
     */
    addImportantStyles(styles) {
        return styles.replace(";", " !important;");
    }

    /**
     * Инекция на страницу кастомных стилей
     * @returns {*}
     */
    getStyle() {
        const { quizConfig } = this.props;
        const createColorTone = (hex, opacity) => {
            const tempHex = hex.replace("#", "");
            const r = parseInt(tempHex.substring(0, 2), 16);
            const g = parseInt(tempHex.substring(2, 4), 16);
            const b = parseInt(tempHex.substring(4, 6), 16);

            const newRed = r - 26;
            const newGreen = g - 26;
            const newBlue = b - 26;

            return `rgba(${newRed < 0 ? 0 : newRed},${newGreen < 0 ? 0 : newGreen},${
                newBlue < 0 ? 0 : newBlue
            },${opacity / 100})`;
        };
        const createColorHighTone = (hex, opacity) => {
            const tempHex = hex.replace("#", "");
            const r = parseInt(tempHex.substring(0, 2), 16);
            const g = parseInt(tempHex.substring(2, 4), 16);
            const b = parseInt(tempHex.substring(4, 6), 16);

            const newRed = r + 26;
            const newGreen = g + 26;
            const newBlue = b + 26;

            return `rgba(${newRed > 255 ? 255 : newRed},${newGreen > 255 ? 255 : newGreen},${
                newBlue > 255 ? 255 : newBlue
            },${opacity / 100})`;
        };
        const RGB = hexToRgb(quizConfig[cnt.QF_ELEMENTS_COLOR]);
        return (
            <style key={"style"}>
                {`
                .swal2-styled.swal2-confirm{
                    background: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                body { 
                    background-color: ${quizConfig[cnt.QF_MAJOR_COLOR]};
                    scrollbar-color: red !important;
                }
                ::-webkit-scrollbar {
                    width: 10px;
                }
                ::-webkit-scrollbar-track {
                    background: white !important;
                }
                * {
                    scrollbar-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} #F4F5FA !important;
                    scrollbar-width: thin;
                }
                ::-webkit-scrollbar-thumb {
                    background: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                .quiz__custom-block, .hint__subtitle, input[type='radio'], .checkbox-custom, .quiz__custom-block { background-color: #EBEFF5} }
                .checker__wrapper,g, form>div, form>div>div>.form-group , .switch-with-input .custom_block__switcher > .form-group, form>.switch-with-input .form-group,
                body input:required:valid, body textarea:required:valid,
                input[type="range"],
                input[type="radio"] {border-color: ${
                    quizConfig[cnt.QF_ELEMENTS_COLOR]
                } !important, margin-left: 0 !important }
                .progressbar {
                    background-color: #E7E7E7 !important;
                }

                .motivator-button > .label > button{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;   
                }
                .quiz-form__radio .form-group.active{
                    border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;   
                }
                .quiz-form__checkbox .form-group.active{
                    border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;   
                }
                .motivator-button > .label > button{
                    border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important; 
                }
                .motivator-button input[type=checkbox]:checked + span:before{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important; 
                }
                .motivator-answers .motivator-button .label{
                    border-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;  
                    border-radius: 8px; 
                }
                
                ${
                    window.innerWidth > 768
                        ? `
                        .workplace-group img:hover{
                            border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                        }
                        .workplace-group.form-group.active img{
                            border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                        }
                    `
                        : `
                        .image-container .workplace .workplace-group.active img{
                            border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                        }
                        `
                }
                .mobile-answer-tooltip > div{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                .message-block__contact-form .form-answer__send-button{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }

                .form-answer__send-button{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }

                .message-block__contact-form .chat-file-upload i{
                    color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                .motivator-button.active.with-image img{
                    border: 2px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]};
                }

                input[type="radio"]:checked::before{
                    background-image: url(${Check}) !important;
                    background-repeat: no-repeat;
                    position: absolute;
                    top: 50%;
                    left: 58%;
                    transform: translate(-50%, -50%);
                    background-size: 16px 12px;
                    width: 22px;
                    height: 23px;
                }
                .message-block.client .message-side .message-block__message{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }

                .quiz__title::after,
                input[name="workplace"]:checked + .workplace__checker,
                .workplace__checker,
                 .discount__heading::after, .quiz__result-repeat, .progressbar span { background-color: ${
                     quizConfig[cnt.QF_ELEMENTS_COLOR]
                 } !important;}
                 .progressbar span {
                    content: "";
                    background-image:
                    -webkit-gradient(linear, 0 0, 100% 100%,
                        color-stop(.25, rgba(255, 255, 255, .2)),
                        color-stop(.25, transparent), color-stop(.5, transparent),
                        color-stop(.5, rgba(255, 255, 255, .2)),
                        color-stop(.75, rgba(255, 255, 255, .2)),
                        color-stop(.75, transparent), to(transparent)
                    );
                    background-image:
                        -moz-linear-gradient(
                        -45deg,
                        rgba(255, 255, 255, .2) 25%,
                        transparent 25%,
                        transparent 50%,
                        rgba(255, 255, 255, .2) 50%,
                        rgba(255, 255, 255, .2) 75%,
                        transparent 75%,
                        transparent
                    );
                    z-index: 1;
                    -webkit-background-size: 20px 20px;
                    -moz-background-size: 20px 20px;
                    background-size: 20px 20px;
                    -webkit-animation: move 2s linear infinite;
                    -moz-animation: move 2s linear infinite;
                    -webkit-border-top-right-radius: 8px;
                    -webkit-border-bottom-right-radius: 8px;
                        -moz-border-radius-topright: 8px;
                        -moz-border-radius-bottomright: 8px;
                            border-top-right-radius: 8px;
                            border-bottom-right-radius: 8px;
                        -webkit-border-top-left-radius: 20px;
                    -webkit-border-bottom-left-radius: 20px;
                            -moz-border-radius-topleft: 20px;
                        -moz-border-radius-bottomleft: 20px;
                                border-top-left-radius: 20px;
                            border-bottom-left-radius: 20px;
                    overflow: hidden;
                 }
                .workplace input[name="workplace"]:checked {
                    border-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                input[class*="custom_checkbox-input-disable"] {
                    border-width: 1px !important;
                }
                .checker svg {
                    fill: #00A1FC !important;
                }
                .progressbar__description--percent {
                    color: #00A1FC !important; 
                }
                .button__file .upload-icon{
                    margin-right: 10px;
                    width: 27px;
                    transform: translate(-50%, 10px);
                    position: relative;
                    left: 50%;
                }
                .upload{
                    fill: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }

                input[type="radio"]:checked { background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;  }
                .quiz-form__salary > div > div {
                    border: 8px  solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important
                }  
                .checkbox-custom.active
                 {
                    background-color: ${createColorTone(quizConfig[cnt.QF_ELEMENTS_COLOR], 100)} !important;
                    opacity: 1 !important;
                    box-shadow: 7px 10px 40px 0px rgb(255 255 255 / 35%) inset;
                 }
                 .checkbox-custom.active
                 {
                    opacity: 1 !important;
                }
                .button__popup {
                    color: ${quizConfig[cnt.QF_TEXT_COLOR]} !important;
                    background: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                    font-size: 15px;
                    font-weight: 500;
                    transition: 0.5s transform;
                    box-shadow: 7px 10px 40px 0px rgba(255, 255, 255, 0.35) inset;
                }
                .button__popup.pulse {
                    -webkit-animation: pulse 2s linear infinite;
                    -moz-animation: pulse 2s linear infinite;
                }
                .navigation__button.pulse {
                    -webkit-animation: pulse 2s linear infinite;
                    -moz-animation: pulse 2s linear infinite;
                }
                @keyframes pulse {
                    0% {
                        -webkit-box-shadow: 0 0 0 0 rgba(${RGB.r}, ${RGB.g}, ${RGB.b}, 0.4);
                        box-shadow: 0 0 0 0 rgb(${RGB.r}, ${RGB.g}, ${RGB.b}, 0.4);
                    }
                    70% {
                        -webkit-box-shadow: 0 0 0 10px rgba(${RGB.r}, ${RGB.g}, ${RGB.b}, 0);
                        box-shadow: 0 0 0 10px rgb(${RGB.r}, ${RGB.g}, ${RGB.b}, 0);
                    }
                    100% {
                        -webkit-box-shadow: 0 0 0 0 rgba(${RGB.r}, ${RGB.g}, ${RGB.b}, 0);
                        box-shadow: 0 0 0 0 rgb(${RGB.r}, ${RGB.g}, ${RGB.b}, 0);
                    }
                }
                .button__popup:hover {
                    transform: scale(1.05);
                    transition: 0.5s transform;
                }
                .css-2b097c-container .css-1hb7zxy-IndicatorsContainer > div{
                    color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                    padding: 0
                }
                .quiz-form__radio label input:checked{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                    border: 1px solid ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                }
                .navigation__buttons .prev {
                    border:1px solid #b7ceef !important;
                    color: #b7ceef !important;
                    background-color: white !important;
                }
                .css-1n7v3ny-option {
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                    color: white;
                }
                .navigation__buttons .next {
                    background: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                    color:  ${quizConfig[cnt.QF_TEXT_COLOR]} !important;
                }
                .custom-res-button{
                    height: 80px;
                    border-radius: 45px !important;
                    margin: 0;
                    width: 100% !important;
                    max-width: unset !important;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                }

                .navigation__buttons button:disabled{
                    opacity: 0.6
                }
                // .upoad-button label[for='file'], .upoad-button label.file{
                //     background: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important;
                // }
                input[type='range']::-webkit-slider-runnable-track,
                input[type='range']::-moz-range-track{
                        background: #00A1FC !important;
                }
                input[class*="custom_checkbox_multiple"] {
                    border-left: #ffffff00 !important;
                    
                }
                input[class*="custom_checkbox-many"] {
                    border-left: #ffffff00 !important;
                }
                input[class*="custom_checkbox-many-less"] {
                    border-left: #ffffff00 !important;
                    
                }
                textarea {border-color: #00A1FC !important}
                .swiper-button-next, .swiper-button-prev {
                    background-color: #00A1FC !important;
                    color: #fff;
                }
                .swiper-scrollbar-drag { 
                    background: #00A1FC !important;
                    // padding-left: 5px;
                    // padding-right: 5px;
                    // margin-left: -10px;
                    // margin-right: -10px;
                    width: 100px;
                }
                .file_name{
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important; 
                    color: ${quizConfig[cnt.QF_TEXT_COLOR]} !important;
                }
                .motivator-button.step-back {
                    background-color: ${quizConfig[cnt.QF_ELEMENTS_COLOR]} !important; 
                }
                .file-item.uploading-file label span{
                    color: ${quizConfig[cnt.QF_TEXT_COLOR]} !important;
                }
                .swiper-scrollbar {
                    border-radius: 3px;
                }
                ${quizConfig.customStyles ? this.addImportantStyles(quizConfig.customStyles) : ""}
            `}
            </style>
        );
    }

    /**
     * Лоадер на странице
     * @returns {*}
     */
    getLoader() {
        return (
            <div key={"busyIndicator"} className="quiz quiz-modal" style={{ display: "block", margin: "10px auto" }}>
                <div className="quiz-modal__container container" style={{ height: "100%" }}>
                    <div className={"row  text-center align-middle"} style={{ height: "100%" }}>
                        <Loader type={"ball-grid-pulse"} active={true} color={"#226cac"} />
                    </div>
                </div>
            </div>
        );
    }

    getResult() {
        const {
            quizConfig,
            answerHistory,
            quizId,
            revision_id,
            inIFrame,
            actions,
            sessionId,
            resultSended,
            ref,
            roistatCookie,
            additionalParams,
            discount
        } = this.props;

        const { sendProgress } = actions;

        calculateResult(
            quizConfig,
            answerHistory,
            quizId,
            revision_id,
            inIFrame,
            sessionId,
            sendProgress,
            resultSended,
            ref,
            roistatCookie,
            !quizConfig[QF_SHOW_RESULTS],
            _.isUndefined(additionalParams[cnt.NAV_RESULT]) ? null : additionalParams[cnt.NAV_RESULT],
            discount ? discount : false
        );
    }

    render() {
        const {
            dataLoaded,
            actions,
            question,
            quizConfig,
            quizSettings,
            hasUnlimitedPackage,
            answerHistory,
            quizId,
            revision_id,
            inIFrame,
            hovered,
            sessionId,
            needSendProgress,
            progressData,
            sendStartStat,
            disableLogo,
            disableResult,
            ref,
            uploadPercent,
            state,
            willShow,
            waitShowEvent,
            closeWaited,
            closedQuestion,
            additionalParams,
            discountSign,
            discount,
            extendedResult,
            roistatCookie,
            has_contact_free_package,
            prevQuestion
        } = this.props;
        const {
            loadConfig,
            next,
            prev,
            change,
            changeContact,
            aHover,
            aLeave,
            sendProgress,
            sendStart,
            fileUpload,
            askConfig,
            quizWillShow,
            bidWaitClose,
            checkResult,
            countFile,
            removeFile
        } = actions;

        const { chatTaken, operatorOnline, countDownId, messageHistoryPreload } = this.state;
        const isHasBackgroundImage = quizConfig && !!quizConfig.background_image;
        // if (sessionId && !webSocket) {
        //     const startWebSocket = () => {
        //         webSocket = new WebSocket("wss://upload.enquiz.io/chat/" + sessionId);
        //         this.setState({ webSocket: webSocket });

        //         webSocket.onmessage = evt => {
        //             const messageData = JSON.parse(evt.data);

        //             if (messageData.MessageType === "chat_accepted") {
        //                 const audio = new Audio("./public/audio.ogg");
        //                 this.setState({ operatorOnline: true });
        //                 audio.play();
        //             }

        //             if (messageData.MessageType === "operator") {
        //                 const date = new Date(messageData.Date * 1000);
        //                 const hoursAndMinutesDate =
        //                     date.getHours() +
        //                     ":" +
        //                     (date.getMinutes() < 10 ? `0${date.getMinutes()}` : date.getMinutes());
        //                 const messageObject = {
        //                     type: messageData.MessageType,
        //                     messageText: messageData.Message,
        //                     date: hoursAndMinutesDate
        //                 };
        //                 this.setState({ messageHistoryPreload: [...this.state.messageHistoryPreload, messageObject] });
        //             }
        //         };
        //         webSocket.onclose = () => {
        //             console.log('webSocket.onclose')
        //             webSocket = null;
        //             setTimeout(startWebSocket, 2000);
        //         };
        //         webSocket.onerror = () => {
        //             console.log('webSocket.onerror')
        //             webSocket = null;
        //             setTimeout(startWebSocket, 2000);
        //         };
        //     };
        //     // startWebSocket();
        // }

        const currentQuestion =
            quizConfig && quizConfig[cnt.QF_QUESTIONS][question] ? quizConfig[cnt.QF_QUESTIONS][question] : null;
        let children = [];
        let wrapperClass = null;
        let wrapperStyle = null;
        let yaCounter = null;

        if (quizConfig && quizConfig[cnt.QF_METRICA_ID]) {
            try {
                yaCounter = new Ya.Metrika({ id: quizConfig[cnt.QF_METRICA_ID] });
            } catch (e) {}
        }
        if (quizConfig && quizConfig.fb_metrika) {
            try {
                ReactPixel.init(quizConfig.fb_metrika);
                ReactPixel.pageView();
            } catch (e) {}
        }
        /*
        if (quizConfig && quizConfig.google_metrika) {
            try {
                ReactGA.initialize(quizConfig.google_metrika);
                ReactGA.pageview(window.location.pathname + window.location.search);
                //ReactGA.pageview("enquiz/" + window.location.search);
            } catch (e) {}
        }
        */
        // let isQuizExtended = null;

        // if(quizConfig) {
        //     isQuizExtended = quizConfig[cnt.QF_RESULTS_TYPE] === cnt.RT_MIXED;
        // }
        if (needSendProgress) {
            sendProgress(progressData);
            if (JSON.parse(progressData)["last_step"]) {
                const step = "ENQUIZ_STEP_" + JSON.parse(progressData)["last_step"];
                if (yaCounter) {
                    yaCounter.reachGoal(step);
                    console.log("ATTEMPT TO LOG GOAL " + step);
                }
                if (quizConfig.fb_metrika) {
                    ReactPixel.trackCustom(step);
                }
                /*
                if (quizConfig.google_metrika) {
                    ReactGA.event({
                        category: "enquiz",
                        value: step
                    });
                }
                */
                if (quizConfig.google_metrika && window.gtag) {
                    gtag("event", step, { event_category: "enquiz" });
                }
            }
        }

        if (sendStartStat && quizConfig[cnt.QF_PLACEMENT_TYPE] === EMBEDDED) {
            sendStart(quizId);
            if (yaCounter) {
                console.log("ATTEMPT TO LOG GOAL");
                yaCounter.reachGoal("ENQUIZ_START");
            }
            if (quizConfig.fb_metrika) {
                ReactPixel.trackCustom("ENQUIZ_START");
            }
            /*
            if (quizConfig.google_metrika) {
                ReactGA.event({
                    category: "enquiz",
                    action: "ENQUIZ_START"
                });
            }
            */
            if (quizConfig.google_metrika && window.gtag) {
                gtag("event", "ENQUIZ_START", { event_category: "enquiz" });
            }
        } else if (willShow && waitShowEvent && quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED && sendStartStat) {
            sendStart(quizId);
            if (yaCounter) {
                console.log("ATTEMPT TO LOG GOAL");
                yaCounter.reachGoal("ENQUIZ_START");
            }
            if (quizConfig.fb_metrika) {
                ReactPixel.trackCustom("ENQUIZ_START");
            }
            /*
            if (quizConfig.google_metrika) {
                ReactGA.event({
                    category: "enquiz",
                    action: "ENQUIZ_START"
                });
            }
            */
            if (quizConfig.google_metrika && window.gtag) {
                gtag("event", "ENQUIZ_START", { event_category: "enquiz" });
            }
        }

        if (dataLoaded && quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED && !waitShowEvent && !willShow) {
            quizWillShow();
        }

        if (
            !closeWaited &&
            _.isNull(closedQuestion) &&
            (quizConfig && quizConfig[cnt.QF_PLACEMENT_TYPE] === BUILDINDIALOG)
        ) {
            bidWaitClose();
        }
        if (!dataLoaded) {
            if (inIFrame) {
                askConfig();
            } else {
                loadConfig();
            }
            // children.push(this.getLoader());
        } else if (dataLoaded && state !== cnt.S_PUBLISHED) {
            // children.push(this.getLoader());
        } else if (question === cnt.QS_SLIDE) {
            const backgroundImage = quizConfig[cnt.QF_BACKGROUND_IMAGE];
            const isHasImage = !!backgroundImage && typeof backgroundImage === "string";
            quizConfig[QF_DISABLE_LOGO] = disableLogo;

            // Затавка
            wrapperClass = cn(["screen", "fullscreen"]);
            children.push(this.getStyle());

            if (isHasImage || (backgroundImage === "" && quizConfig[cnt.QF_SIDE_IMAGE] === "")) {
                wrapperStyle = {
                    background: `url(${backgroundImage.replace(
                        "s3-eu-west-2.amazonaws.com",
                        "storage.yandexcloud.net"
                    )}) no-repeat center center fixed`,
                    backgroundSize: "cover"
                };

                children.push(
                    <Cover
                        key={"cover"}
                        title={quizConfig[cnt.QF_QUIZ_TITLE]}
                        subTitle={quizConfig[cnt.QF_QUIZ_DESCRIPTION]}
                        buttonTitle={quizConfig[cnt.QF_BUTTON_TEXT]}
                        onClick={_.partial(next, quizId)}
                        disableLogo={disableLogo}
                        buttonAnimation={quizConfig[cnt.BUTTON_ANIMATION]}
                        typewriterForTitle={quizConfig[cnt.TYPEWRITER_FOR_TITLE]}
                        showContactInfo={quizConfig[QF_SHOW_CONTACT_INFO]}
                        companyName={quizConfig[QF_COMPANY_NAME]}
                        descriptionActivity={quizConfig[QF_DESCRIPTION_ACTIVITY]}
                        companyPhone={quizConfig[QF_COMPANY_PHONE]}
                        openingHours={quizConfig[QF_OPENING_HOURS]}
                        placeAtBottom={quizConfig[QF_PLACE_AT_BOTTOM]}
                    />
                );
            } else {
                wrapperStyle = {
                    backgroundSize: "cover"
                };

                children.push(
                    <CoverSideImage
                        key={"cover"}
                        title={quizConfig[cnt.QF_QUIZ_TITLE]}
                        subTitle={quizConfig[cnt.QF_QUIZ_DESCRIPTION]}
                        buttonTitle={quizConfig[cnt.QF_BUTTON_TEXT]}
                        image={quizConfig[cnt.QF_SIDE_IMAGE]}
                        onClick={_.partial(next, quizId)}
                        disableLogo={disableLogo}
                        buttonAnimation={quizConfig[cnt.BUTTON_ANIMATION]}
                        typewriterForTitle={quizConfig[cnt.TYPEWRITER_FOR_TITLE]}
                        showContactInfo={quizConfig[QF_SHOW_CONTACT_INFO]}
                        companyName={quizConfig[QF_COMPANY_NAME]}
                        descriptionActivity={quizConfig[QF_DESCRIPTION_ACTIVITY]}
                        companyPhone={quizConfig[QF_COMPANY_PHONE]}
                        openingHours={quizConfig[QF_OPENING_HOURS]}
                        placeAtBottom={quizConfig[QF_PLACE_AT_BOTTOM]}
                    />
                );
            }
        } else if (_.isNumber(question)) {
            // Вопросы
            children.push(this.getStyle());
            wrapperClass = cn(["main-section"]);
            wrapperStyle = {
                backGround: quizConfig[cnt.QF_MAJOR_COLOR]
            };
            let isRequired = false;
            let disableNext = false;
            let nextHandler = next;
            let changeHandler = change;
            let discountLabel = discount ? `${discount} ${discountSign}` : false;
            const questionIsFile = currentQuestion[cnt.QF_TYPE] === QT_FILE;

            currentQuestion[cnt.QF_ANSWERWS].map(answer => {
                if (!isRequired && answer[cnt.QF_REQUIRED]) {
                    isRequired = true;
                }
            });

            if (!isRequired && [QT_OPTION, QT_OPTION_IMAGE].indexOf(currentQuestion[QF_TYPE]) > -1) {
                isRequired = true;
            }

            if (
                isRequired &&
                (_.isUndefined(currentQuestion[cnt.QF_VALUE]) || _.isEmpty(currentQuestion[cnt.QF_VALUE]))
            ) {
                disableNext = true;
            }

            if (isRequired && !disableNext && currentQuestion[cnt.QF_VALUE] && currentQuestion[cnt.QF_VALUE].length) {
                currentQuestion[cnt.QF_VALUE].map(item => {
                    if (!disableNext && !_.isUndefined(item["value"])) {
                        disableNext = item["value"] === "" || item["value"] === false;
                    }
                });
            }

            let fileCount = 0;

            if (currentQuestion[cnt.QF_TYPE] === QT_FILE && quizConfig[cnt.QF_VALUE]) {
                fileCount = quizConfig[QF_VALUE].length;
            }

            if (currentQuestion[cnt.QF_TYPE] === QT_OPTION) {
                // если один из чекбоксово не заполнен, то запретить идти дальше
                if (!_.isUndefined(currentQuestion[cnt.QF_VALUE])) {
                    if (currentQuestion[cnt.QF_MULTIPLE]) {
                        let isEmptyAnyCustomAnswer = false;
                        currentQuestion[cnt.QF_ANSWERWS].map((answer, index) => {
                            currentQuestion[cnt.QF_VALUE].map(val => {
                                if (val.id === index) {
                                    if (
                                        (answer[cnt.CUSTOM] && val[cnt.QF_VALUE] === true) ||
                                        val[cnt.QF_VALUE] === cnt.VALUE_TRUE
                                    ) {
                                        isEmptyAnyCustomAnswer = true;
                                    }
                                }
                            });
                        });

                        if (isEmptyAnyCustomAnswer) {
                            disableNext = true;
                        }
                        // если кастомный тип "вариант" не заполнен, то запретить идти дальше
                    } else {
                        const answer = currentQuestion[cnt.QF_ANSWERWS][currentQuestion[cnt.QF_VALUE][0].id];
                        if (answer[cnt.CUSTOM]) {
                            if (
                                currentQuestion[cnt.QF_VALUE][0][cnt.QF_VALUE] === true ||
                                currentQuestion[cnt.QF_VALUE][0][cnt.QF_VALUE] === cnt.VALUE_TRUE
                            ) {
                                disableNext = true;
                            }
                        }
                    }
                }
            }

            if (
                !disableNext &&
                currentQuestion[cnt.QF_TYPE] === QT_FILE &&
                !_.isNull(uploadPercent) &&
                !_.isUndefined(currentQuestion[cnt.QF_VALUE]) &&
                currentQuestion[cnt.QF_VALUE][fileCount] &&
                currentQuestion[cnt.QF_VALUE][fileCount]["value"] instanceof File
            ) {
                disableNext = true;
                changeHandler = null;
            }

            if (
                currentQuestion[cnt.QF_TYPE] === QT_FILE &&
                _.isNull(uploadPercent) &&
                !_.isUndefined(currentQuestion[cnt.QF_VALUE]) &&
                currentQuestion[cnt.QF_VALUE][fileCount] &&
                currentQuestion[cnt.QF_VALUE][fileCount]["value"] instanceof File
            ) {
                // uploadFileHnadler = _.partial(fileUpload, currentQuestion[cnt.QF_VALUE][fileCount]["value"], fileCount);
                // nextHandler = _.partial(fileUpload, currentQuestion[cnt.QF_VALUE][fileCount]["value"], fileCount);
            }

            const answerImg = quizConfig[cnt.QF_QUESTIONS][question][cnt.QF_QUESTION_BACKGROUND_IMAGE];
            const isHasAnswerImg = !!answerImg && typeof answerImg === "string";

            if (quizConfig[cnt.QF_QUESTIONS][question][cnt.QF_TYPE] === cnt.QT_MOTIVATOR) {
                if (isHasAnswerImg) {
                    wrapperClass = cn(["main-section", "bgCover"], {
                        "motivator-container": quizConfig[cnt.QF_QUESTIONS][question][cnt.QF_TYPE] === cnt.QT_MOTIVATOR
                    });
                    wrapperStyle = {
                        background: `url(${answerImg.replace(
                            "s3-eu-west-2.amazonaws.com",
                            "storage.yandexcloud.net"
                        )}) no-repeat center center fixed`
                    };
                }
                children.push(
                    <MotivatorContainer
                        key={`MotivatorContainer_${question}`}
                        config={quizConfig}
                        onChange={changeHandler}
                        question={question}
                        onNext={nextHandler}
                        onPrev={prev}
                        disableLogo={disableLogo}
                        isMultiply={currentQuestion[cnt.QF_MULTIPLE]}
                    />
                );
            } else {
                const backgroundImg = quizConfig.background_image;
                const isHasBackgroundImg = !!backgroundImg && typeof backgroundImg === "string";

                if (isHasBackgroundImg) {
                    wrapperStyle["backgroundImage"] = `url(${backgroundImg.replace(
                        "s3-eu-west-2.amazonaws.com",
                        "storage.yandexcloud.net"
                    )})`;
                }

                wrapperStyle["backgroundSize"] = "cover";
                wrapperStyle["backgroundRepeat"] = "no-repeat";
                wrapperStyle["backgroundPosition"] = "center center";

                const discountLabel = discount ? `${discount} ${discountSign}` : false;

                const dataForDiscountBlock = {
                    discountVisiable: quizConfig[QF_DISCOUNT_VISIBLE],
                    discountLabel: discountLabel,
                    discountTitle: quizConfig.discount_title
                };

                children.push(
                    <Container key={`container_${question}`} inIframe={quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED}>
                        <QuestionForm
                            config={quizConfig}
                            onChange={changeHandler}
                            question={question}
                            count={answerHistory.length || 0}
                            onHover={aHover}
                            onLeave={aLeave}
                            hovered={hovered}
                            percent={uploadPercent}
                            discountLabel={discountLabel}
                            countFile={countFile}
                            uploadFile={fileUpload}
                            questionIsFile={questionIsFile}
                            removeFile={removeFile}
                            operatorOnline={operatorOnline}
                            current={question}
                            total={quizConfig[cnt.QF_QUESTIONS].length}
                            isMultiply={currentQuestion[cnt.QF_MULTIPLE]}
                            isMandatory={isRequired}
                            disableLogo={disableLogo}
                        >
                            <ButtonRow
                                current={question}
                                total={quizConfig[cnt.QF_QUESTIONS].length}
                                disableNext={disableNext}
                                next={nextHandler}
                                prev={prev}
                                disableLogo={disableLogo}
                                quizConfig={quizConfig}
                                dataForDiscountBlock={dataForDiscountBlock}
                            />
                        </QuestionForm>
                        {!disableLogo && (
                            <div className="logo-motivator question-logo-fixed">
                                <p>{__l("Сделано в сервисе")}</p>{" "}
                                <a href={"https://enquiz.io"} target={"_blank"}>
                                    <img src={require("../../img/quiz-footer-logo-dark.png")} />{" "}
                                </a>
                            </div>
                        )}
                    </Container>
                );
            }
        } else if (quizSettings.chat_mode && !hasUnlimitedPackage && this.state.time >= 0) {
            wrapperClass = cn(["main-section"]);
            const discountLabel = discount ? `${discount} ${discountSign}` : false;

            const dataForDiscountBlock = {
                discountVisiable: quizConfig[QF_DISCOUNT_VISIBLE],
                discountLabel: discountLabel,
                discountTitle: quizConfig.discount_title
            };

            if (countDownId === 0) {
                let countDownId = setInterval(() => {
                    timeForWaiting = timeForWaiting - 1;
                    this.setState({ time: timeForWaiting });
                }, 1000);
                this.setState({ countDownId });
            }

            const messageSystem = {
                messageText: "Требуется безлимитный пакет для онлайн чата. Вы будете переведены на результат через",
                type: "chat_not_taken"
            };
            children.push(this.getStyle());
            children.push(
                <Container key={`container_${question}`} inIframe={quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED}>
                    <div className="quiz__container">
                        <QuizTitle dataForDiscountBlock={dataForDiscountBlock}>{quizConfig[QF_QUIZ_TITLE]}</QuizTitle>
                        <SystemMessage
                            className="message-block__system_without-border"
                            message={messageSystem}
                            timeForWaiting={this.state.time}
                        />
                    </div>
                </Container>
            );
        } else if (
            quizSettings.chat_mode &&
            chatTaken &&
            hasUnlimitedPackage &&
            sessionId &&
            ((quizSettings.results_if_offline && operatorOnline) ||
                (!quizSettings.enable_pause && operatorOnline) ||
                quizSettings.enable_pause)
        ) {
            const setChatTaken = value => {
                this.setState({ chatTaken: value });
            };
            wrapperClass = cn(["main-section"]);
            const discountLabel = discount ? `${discount} ${discountSign}` : false;
            children.push(this.getStyle());
            children.push(
                <Container key={`container_${question}`} inIframe={quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED}>
                    <div className="quiz__container">
                        <ChatContainer
                            webSocket={this.state.webSocket}
                            setChatTaken={setChatTaken}
                            operatorOnline={operatorOnline}
                            quizConfig={quizConfig}
                            messageHistoryPreload={this.state.messageHistoryPreload}
                            quizSettings={quizSettings}
                            discountLabel={discountLabel}
                            question={question}
                        />
                    </div>
                </Container>
            );
        } else if (question === cnt.QS_CONTACTS) {
            //Контакты
            wrapperStyle = {};
            const backgroundImg = quizConfig.background_image;
            const isHasBackgroundImg = !!backgroundImg && typeof backgroundImg === "string";

            if (isHasBackgroundImg) {
                wrapperStyle["backgroundImage"] = `url(${backgroundImg.replace(
                    "s3-eu-west-2.amazonaws.com",
                    "storage.yandexcloud.net"
                )})`;
                wrapperStyle["backgroundSize"] = "cover";
                wrapperStyle["backgroundRepeat"] = "no-repeat";
                wrapperStyle["backgroundPosition"] = "center center";
            }

            wrapperClass = cn(["main-section"]);
            children.push(this.getStyle());
            let requiredFill = true;
            quizConfig[cnt.QF_CONTACTS_LIST].map(item => {
                if (item[1] === "required") {
                    requiredFill = !!item[2];
                }
            });
            let disableNext = !requiredFill;

            disableNext = quizConfig[QF_ALLOW_SKIP_CONTACTS] ? false : disableNext;
            const discountLabel = discount ? `${discount} ${discountSign}` : false;

            children.push(
                <Container
                    key={"container"}
                    inIframe={quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED}
                    className="contact-form-container"
                >
                    <ContactsForm
                        getResult={this.getResult.bind(this)}
                        sendProgressAction={sendProgress}
                        progressData={progressData}
                        config={quizConfig}
                        prev={prev}
                        next={next}
                        onChange={changeContact}
                        disableLogo={disableLogo}
                        freePackage={has_contact_free_package}
                        dataForDiscountBlock={{
                            discountVisiable: true,
                            discountLabel,
                            discountTitle: quizConfig.discount_title
                        }}
                    />
                </Container>
            );
        } else if (question === cnt.QS_RESULT) {
            //Резултат
            wrapperClass = extendedResult ? cn(["main-section-motivator"]) : cn(["main-section"]);
            children.push(this.getStyle());
            children.push(
                <Container
                    key={"container"}
                    inIframe={quizConfig[cnt.QF_PLACEMENT_TYPE] !== EMBEDDED}
                    isQuizExtended={extendedResult}
                    className="result-view"
                >
                    <ResultView
                        actions={actions}
                        config={quizConfig}
                        loadConfig={loadConfig}
                        count={answerHistory.length}
                        history={answerHistory}
                        quizId={quizId}
                        revision_id={revision_id}
                        inIFrame={inIFrame}
                        sessionId={sessionId}
                        sendProgressAction={sendProgress}
                        sended={this.props.resultSended}
                        ref={ref}
                        disableLogo={disableLogo}
                        disableResult={disableResult}
                        fastNav={
                            _.isUndefined(additionalParams[cnt.NAV_RESULT]) ? null : additionalParams[cnt.NAV_RESULT]
                        }
                        discountLabel={discount ? discount : false}
                        checkResult={checkResult}
                        roistatCookie={roistatCookie}
                        has_contact_free_package={has_contact_free_package}
                        hasUnlimitedPackage={hasUnlimitedPackage}
                        answerHistory={answerHistory}
                        prevQuestion={prevQuestion}
                    />
                </Container>
            );
        }

        if (
            quizConfig &&
            quizConfig[cnt.QF_QUESTIONS] &&
            quizConfig[cnt.QF_QUESTIONS][question] &&
            quizConfig[cnt.QF_QUESTIONS][question][cnt.QF_TYPE] === cnt.QT_MOTIVATOR
        ) {
            wrapperClass = cn(wrapperClass, "motivator-container", "without-height");
        }

        if (countDownId !== 0 && timeForWaiting < 0) {
            clearInterval(countDownId);
        }

        const image = quizConfig && quizConfig.background_image;
        const isHasBackgroundImg = !!image && typeof image === "string";

        if (
            isHasBackgroundImg &&
            (!wrapperStyle || (wrapperStyle && !wrapperStyle["backgroundImage"] && !wrapperStyle["background"]))
        ) {
            wrapperStyle = {};
            wrapperStyle["backgroundImage"] = `url(${image.replace(
                "s3-eu-west-2.amazonaws.com",
                "storage.yandexcloud.net"
            )})`;
            wrapperStyle["backgroundSize"] = "cover";
            wrapperStyle["backgroundRepeat"] = "no-repeat";
            wrapperStyle["backgroundPosition"] = "center center";
        }

        return (
            <section id="main-section-motivator" className={wrapperClass}>
                {isHasBackgroundImage && <div className="container_cover" />}
                {children}
                <div className="container-image-cover" style={wrapperStyle} />
            </section>
        );
    }
}

function mapStateToProps(state) {
    return { ...state };
}

function mapDispatchToProps(dispatch) {
    return {
        actions: bindActionCreators(QuizActions, dispatch)
    };
}

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(MainContainer);
