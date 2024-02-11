import React, { Component } from "react";
import QuizTitle from "../../QuizTitle/QuizTitle";
import ReactDOMServer from "react-dom/server";
import {
    C_PHONE_PREFIX,
    QF_DISCOUNT_INCREMENT,
    QF_DISCOUNT_VISIBLE,
    QF_EXPERT_DESCRIPTION,
    QF_EXPERT_IMAGE,
    QF_EXPERT_NAME,
    QF_EXPERT_POSITION,
    QF_QUESTION_DESCRIPTION,
    QF_QUESTION_IMAGE,
    QF_QUESTIONS,
    QF_QUIZ_TITLE,
    FILE_UPLOAD_URL,
    QF_SHOW_EXPERT,
    QP_UNFINISHED,
    RCP_URL
} from "../../../constants/question";
import cn from "classnames";
import uploadImage from "../../../img/upload.png";
import closeIcon from "../../../img/red.png";
import QuizSpecialist from "../../QuizSpecialist/QuizSpecialist";
import QuizHint from "../../QuizHint/QuizHint";
import $ from "jquery";
import "./style.sass";
import { TelegramIcon } from "./icons";
import { SystemMessage } from "./components/SystemMessage";
import { CIEMail, CIName, CISkype, CITelegram, CIViber } from "../../ContactInput/ContactInput";
import PhoneInput from "react-phone-input-2";
import { getPattern } from "../../../tools/functions";

class ChatContainer extends Component {
    constructor(props) {
        super(props);

        this.state = {
            chatAccepted: false,
            chatClosed: false,
            messageHistory: [],
            answer: "",
            timeForWaiting: 120,
            countDownId: 0,
            contactEmail: "",
            contactTelegram: "",
            contactSkype: "",
            contactViber: "",
            contactPhone: "",
            contactWhatsApp: "",
            contactName: "",
            file: ""
        };
    }
    audio = new Audio("./public/audio.ogg");

    timer() {
        this.setState({
            timeForWaiting: this.state.timeForWaiting - 1
        });
        if (this.state.timeForWaiting < 1) {
            clearInterval(this.state.countDownId);
        }
    }

    onMessage(evt, timerId) {
        const messageData = JSON.parse(evt.data);
        if (!this.state.messageHistory.find(item => item.ID === messageData.ID)) {
            switch (messageData.MessageType) {
                case "chat_accepted": {
                    const chatAcceptedMessage = {
                        type: "chat_accept",
                        messageText: "Консультант принял вашу заявку и в данный момент готовит ответ."
                    };
                    this.audio.play();
                    this.setState({ chatAccepted: true, messageHistory: [chatAcceptedMessage] });
                    clearTimeout(timerId);
                    clearTimeout(this.state.countDownId);
                    break;
                }
                case "chat_closed": {
                    const chatClosedMessage = {
                        type: "chat_closed",
                        messageText: (
                            <span>
                                Это обращение закрыто, если вы хотите продолжить беседу, то начните{" "}
                                <a href="#" onClick={() => location.reload()}>
                                    заново
                                </a>
                            </span>
                        )
                    };
                    this.setState({
                        chatClosed: true,
                        chatAccepted: false,
                        messageHistory: [...this.state.messageHistory, chatClosedMessage]
                    });
                    break;
                }
                case "operator":
                case "client":
                case "request_email":
                case "request_telegram":
                case "request_skype":
                case "request_viber":
                case "request_phone":
                case "request_whatsapp":
                case "request_name":
                case "request_file": {
                    const {
                        contactEmail,
                        contactSkype,
                        contactTelegram,
                        contactViber,
                        contactPhone,
                        contactWhatsApp,
                        contactName
                    } = this.state;
                    const contactsValues = [
                        contactEmail,
                        contactTelegram,
                        contactSkype,
                        contactViber,
                        contactPhone,
                        contactWhatsApp,
                        contactName
                    ];
                    const lastElement = this.state.messageHistory[this.state.messageHistory.length - 1];

                    //if (!(lastElement.typeContacts && contactsValues.includes(messageData.Message) && messageData.Message !== '')) {
                    if (messageData.MessageType !== "client") {
                        this.audio.play();
                    }

                    const date = new Date(messageData.Date * 1000);
                    const hoursAndMinutesDate =
                        date.getHours() + ":" + (date.getMinutes() < 10 ? `0${date.getMinutes()}` : date.getMinutes());

                    const changeLinks = text => {
                        const regExp = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/gi;
                        return text.replace(regExp, "<a href='$1' target='_blank'>$1</a>");
                    };

                    let messageObject = {
                        type: messageData.MessageType,
                        messageText: <span dangerouslySetInnerHTML={{ __html: changeLinks(messageData.Message) }} />,
                        date: hoursAndMinutesDate,
                        ID: messageData.ID
                    };

                    if (messageData.MessageType === "request_email") {
                        messageObject.messageText = "Пожалуйста, укажите вашу электронную почту";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "email";
                    }

                    if (messageData.MessageType === "request_telegram") {
                        messageObject.messageText = "Пожалуйста, укажите ваш телеграм";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "telegram";
                    }

                    if (messageData.MessageType === "request_skype") {
                        messageObject.messageText = "Пожалуйста, укажите ваш Skype";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "skype";
                    }

                    if (messageData.MessageType === "request_viber") {
                        messageObject.messageText = "Пожалуйста, укажите ваш Viber";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "viber";
                    }

                    if (messageData.MessageType === "request_phone") {
                        messageObject.messageText = "Пожалуйста, укажите ваш номер телефона";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "phone";
                    }

                    if (messageData.MessageType === "request_whatsapp") {
                        messageObject.messageText = "Пожалуйста, укажите ваш WhatsApp";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "whatsApp";
                    }

                    if (messageData.MessageType === "request_name") {
                        messageObject.messageText = "Пожалуйста, укажите ваше имя";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "name";
                    }

                    if (messageData.MessageType === "request_file") {
                        messageObject.messageText = "Пожалуйста, прикрепите файл";
                        messageObject.type = "operator";
                        messageObject.typeContacts = "file";
                    }

                    this.setState({ messageHistory: [...this.state.messageHistory, messageObject] }, () => {
                        const messageContainer = $(".message-container");
                        const scroll = messageContainer.scrollTop() + messageContainer.height();
                        messageContainer.scrollTop(scroll);
                    });
                }
            }
        }
    }

    componentDidMount() {
        const { quizSettings, setChatTaken, webSocket, operatorOnline, messageHistoryPreload, sessionId } = this.props;
        const { chatAccepted, timeForWaiting } = this.state;

        let timerId = 0;

        if (operatorOnline) {
            const chatAccepted = {
                type: "chat_accept",
                messageText: "Консультант принял вашу заявку и в данный момент готовит ответ."
            };

            if (messageHistoryPreload.length !== 0) {
                const arrayShare = [chatAccepted].concat(messageHistoryPreload, this.state.messageHistory);
                this.setState({ messageHistory: arrayShare });
            } else {
                this.setState({ messageHistory: [...this.state.messageHistory, chatAccepted] });
            }
            this.audio.play();
        } else {
            timerId = setTimeout(() => {
                if (!this.state.chatAccepted) {
                    setChatTaken(false);
                }
            }, 120 * 1000);

            let countDownId = setInterval(this.timer.bind(this), 1000);

            this.setState({ countDownId });

            const chatNotTakenMessage = {
                type: "chat_not_taken",
                messageText: "Ваш ответ отправлен консультанту. Ждем его подключения еще"
            };

            this.setState({ messageHistory: [...this.state.messageHistory, chatNotTakenMessage] });
        }

        if (webSocket) {
            webSocket.onmessage = evt => this.onMessage(evt, timerId);
            this.setState({ enablePause: quizSettings.enablePause });
        }
    }

    componentDidUpdate(prevProps, prevState, snapshot) {
        const { webSocket } = this.props;
        webSocket.onmessage = evt => this.onMessage(evt);
    }

    render() {
        const { quizConfig, discountLabel, operatorOnline, question, quizSettings, webSocket } = this.props;
        const { chatAccepted, chatClosed, messageHistory, answer, timeForWaiting } = this.state;

        const answerForm = $("#answer-form-control");
        answerForm.off("keydown");
        answerForm.on("keydown", event => {
            if (
                event.key === "Enter" &&
                answerForm.is(":focus") &&
                (!!messageHistory.find(item => item.type === "chat_accept") &&
                    !!!messageHistory.find(item => item.type === "chat_closed"))
            ) {
                sendAnswer("answer");
            }
        });

        const dataForDiscountBlock = {
            discountVisiable: quizConfig[QF_DISCOUNT_VISIBLE],
            discountLabel: discountLabel,
            discountTitle: quizConfig.discount_title
        };

        const title = quizConfig[QF_QUIZ_TITLE];

        const getSpecialistBlock = () => {
            const { quizConfig, discountLabel } = this.props;
            const { discount_title } = quizConfig;

            if (!quizConfig[QF_SHOW_EXPERT] && !quizConfig[QF_DISCOUNT_VISIBLE]) return null;

            return (
                <QuizSpecialist
                    discountValue={discountLabel}
                    image={quizConfig[QF_EXPERT_IMAGE]}
                    name={quizConfig[QF_EXPERT_NAME]}
                    role={quizConfig[QF_EXPERT_POSITION]}
                    description={quizConfig[QF_EXPERT_DESCRIPTION]}
                    discountVisible={quizConfig[QF_DISCOUNT_VISIBLE] && discountLabel}
                    discountGrows={quizConfig[QF_DISCOUNT_INCREMENT]}
                    specVisible={quizConfig[QF_SHOW_EXPERT]}
                    discountTitle={discount_title}
                />
            );
        };

        const getQuestionImageBlock = () => {
            const { quizConfig, question } = this.props;
            const currentQuestion = quizConfig[QF_QUESTIONS][question] || {};

            let image = null;
            image = currentQuestion[QF_QUESTION_IMAGE];
            return image ? <QuizHint image={image} /> : null;
        };

        const spec = getSpecialistBlock();
        const imgQuestion = getQuestionImageBlock();

        const sendAnswer = (type, event) => {
            const {
                contactEmail,
                contactTelegram,
                contactSkype,
                contactViber,
                contactPhone,
                contactWhatsApp,
                contactName
            } = this.state;
            const { webSocket } = this.props;
            if (type === "answer") {
                if (!(answer.trim() === "")) {
                    webSocket.send(answer);
                    this.setState({ answer: "" });
                }
            } else {
                switch (type) {
                    case "email": {
                        webSocket.send(contactEmail);
                        break;
                    }
                    case "telegram": {
                        webSocket.send(contactTelegram);
                        break;
                    }
                    case "skype": {
                        webSocket.send(contactSkype);
                        break;
                    }
                    case "viber": {
                        webSocket.send(contactViber);
                        break;
                    }
                    case "phone": {
                        webSocket.send(contactPhone);
                        break;
                    }
                    case "whatsApp": {
                        webSocket.send(contactWhatsApp);
                        break;
                    }
                    case "name": {
                        webSocket.send(contactName);
                        break;
                    }
                    case "file": {
                        this.setState({ fileLoading: true });
                        let form = new FormData();
                        form.append("file", this.state.file);
                        $.ajax({
                            url: FILE_UPLOAD_URL,
                            data: form,
                            type: "POST",
                            contentType: false,
                            processData: false,
                            success: link => {
                                webSocket.send(link.Url);
                                this.setState({ fileLoading: false });
                            }
                        });
                    }
                }
                event.preventDefault();
            }
        };

        const getContactsForm = type => {
            const {
                contactEmail,
                contactTelegram,
                contactSkype,
                contactViber,
                contactPhone,
                contactWhatsApp,
                messageHistory,
                contactName
            } = this.state;

            const format = "+. (...) ...-..-..";
            const pattern = getPattern(format);

            const submitHandler = event => {
                if (event.nativeEvent.key === "Enter") {
                    $(`#${type}-form-submit`).click();
                }
            };

            const fileUploadHandler = event => {
                const file = event.nativeEvent.target.files[0];
                this.setState({ file, fileLoading: true });
                let form = new FormData();
                form.append("file", file);
                $.ajax({
                    url: FILE_UPLOAD_URL,
                    data: form,
                    type: "POST",
                    contentType: false,
                    processData: false,
                    success: link => {
                        webSocket.send(link.Url);
                        this.setState({ fileLoading: false });
                    }
                });
            };

            switch (type) {
                case "email": {
                    return (
                        <CIEMail
                            idForFocus={`${type}-form-control`}
                            value={contactEmail}
                            onChange={event => this.setState({ contactEmail: event.currentTarget.value })}
                            required={true}
                        />
                    );
                }
                case "skype": {
                    return (
                        <CISkype
                            idForFocus={`${type}-form-control`}
                            value={contactSkype}
                            onChange={event => this.setState({ contactSkype: event.currentTarget.value })}
                            required={true}
                        />
                    );
                }
                case "name": {
                    console.log("name");
                    return (
                        <CIName
                            idForFocus={`${type}-form-control`}
                            value={contactName}
                            onChange={event => this.setState({ contactName: event.currentTarget.value })}
                            required={true}
                        />
                    );
                }
                case "telegram": {
                    return (
                        <PhoneInput
                            id="telegram-form-control"
                            value={contactTelegram}
                            country={"ru"}
                            onKeyDown={event => submitHandler(event)}
                            onChange={phone => {
                                this.setState({ contactTelegram: phone });
                            }}
                            placeholder={"+7-800-555-35-35"}
                            inputProps={{ required: true, pattern: pattern }}
                        />
                    );
                }
                case "viber": {
                    return (
                        <PhoneInput
                            id="viber-form-control"
                            value={contactViber}
                            country={"ru"}
                            onKeyDown={event => submitHandler(event)}
                            onChange={(phone, country, event) => {
                                this.setState({ contactViber: phone });
                            }}
                            placeholder={"+7-800-555-35-35"}
                            inputProps={{ required: true, pattern: pattern }}
                        />
                    );
                }
                case "phone": {
                    return (
                        <PhoneInput
                            id="phone-form-control"
                            value={contactPhone}
                            country={"ru"}
                            onKeyDown={event => submitHandler(event)}
                            onChange={phone => {
                                this.setState({ contactPhone: phone });
                            }}
                            placeholder={"+7-800-555-35-35"}
                            inputProps={{ required: true, pattern: pattern }}
                        />
                    );
                }
                case "whatsApp": {
                    return (
                        <PhoneInput
                            id="whatsApp-form-control"
                            value={contactWhatsApp}
                            country={"ru"}
                            onKeyDown={event => submitHandler(event)}
                            onChange={phone => {
                                this.setState({ contactWhatsApp: phone });
                            }}
                            placeholder={"+7-800-555-35-35"}
                            inputProps={{ required: true, pattern: pattern }}
                        />
                    );
                }
                case "file": {
                    return (
                        <div className="chat-file-upload">
                            <label className="file" key={"sf_select"}>
                                <input name="file" type="file" onChange={event => fileUploadHandler(event)} />
                                <span className="button__file">
                                    <i className="fas fa-upload" />
                                    {this.state.file ? this.state.file.name : __l("Добавить файл")}
                                </span>
                            </label>
                        </div>
                    );
                }
            }
        };

        const { show_expert, expert_image } = quizConfig;
        const isHasExpertImage = !!expert_image && typeof expert_image === "string";

        return (
            <div className="chat-container">
                <div className="chat-content">
                    <QuizTitle dataForDiscountBlock={dataForDiscountBlock} current={1} total={2}>
                        {title}
                    </QuizTitle>
                    {show_expert && <div className="right-block__custom-mobile">{spec}</div>}
                    <div className="message-container">
                        {messageHistory.map(message => {
                            const hasOperator = message.type === "operator";
                            console.log(message);
                            console.log(getContactsForm(message.typeContacts));

                            if (
                                message.type === "chat_not_taken" ||
                                message.type === "chat_accept" ||
                                message.type === "chat_closed"
                            ) {
                                return (
                                    <SystemMessage
                                        timeForWaiting={timeForWaiting}
                                        message={message}
                                        isSpinner={!(message.type === "chat_closed")}
                                    />
                                );
                            }

                            return (
                                <div>
                                    <div className={`message-block ${hasOperator ? "operator" : "client"}`}>
                                        <div className="message-side">
                                            {hasOperator &&
                                                isHasExpertImage && (
                                                    <span
                                                        className="message-img"
                                                        style={{
                                                            backgroundImage: `url(${expert_image.replace(
                                                                "s3-eu-west-2.amazonaws.com",
                                                                "storage.yandexcloud.net"
                                                            )})`
                                                        }}
                                                    />
                                                )}
                                            <div className="message-block__message">
                                                {message.messageText}
                                                {message.typeContacts && (
                                                    <form
                                                        id="contacts-form"
                                                        style={{
                                                            justifyContent:
                                                                message.typeContacts === "file" ? "flex-start" : null
                                                        }}
                                                        className={cn("message-block__contact-form", {
                                                            "message-block__contact-form_file":
                                                                message.typeContacts === "file"
                                                        })}
                                                        onSubmit={event => sendAnswer(message.typeContacts, event)}
                                                    >
                                                        {getContactsForm(message.typeContacts)}
                                                        {!(message.typeContacts === "file") ? (
                                                            <button
                                                                id={`${message.typeContacts}-form-submit`}
                                                                type="submit"
                                                                className="form-answer__send-button"
                                                            >
                                                                <i className="fas fa-check" />
                                                            </button>
                                                        ) : (
                                                            <div style={{ marginLeft: "50px" }}>
                                                                {this.state.fileLoading && (
                                                                    <span className="loading">Файл загружается </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </form>
                                                )}
                                            </div>
                                            <div className="message-block__time">{message.date}</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {!!!messageHistory.find(item => item.type === "chat_closed") && (
                        <div className="form-answer">
                            <input
                                id="answer-form-control"
                                className="form-answer__input"
                                type="text"
                                placeholder="Напишите что-нибудь..."
                                value={answer}
                                onChange={event => this.setState({ answer: event.currentTarget.value })}
                            />
                            <button
                                className="form-answer__send-button"
                                disabled={!!!messageHistory.find(item => item.type === "chat_accept")}
                                onClick={() => sendAnswer("answer")}
                            >
                                <i className="fab fa-telegram-plane" />
                            </button>
                        </div>
                    )}
                </div>
                {show_expert && <div className="right-block__custom">{spec}</div>}
            </div>
        );
    }
}

export default ChatContainer;
