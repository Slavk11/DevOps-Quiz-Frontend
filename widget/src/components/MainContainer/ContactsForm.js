/**
 * Форма ввода контактов
 */

import React, { Component } from "react";
import PropTypes from "prop-types";
import classNames from "classnames";
import _ from "lodash";
import noop from 'lodash/noop'
import ReactHtmlParser from "react-html-parser";
import Logo from "../Logo/QuizLogo";
import QuizContaner from "../QuizContainer/QuizContaner";
import {
    QF_ALLOW_SKIP_CONTACTS,
    QF_AT_LEAST_ONE_CONTACT,
    QF_CONTACTS_BUTTON,
    QF_CONTACTS_DETAILS,
    QF_CONTACTS_LIST,
    QF_ENABLE_MESSENGERS,
    QF_MESSENGERS_LIST,
    QF_CONTACTS_TITLE,
    QF_PRIVACY_POLICY_TEXT,
    QF_QUIZ_TITLE,
    QF_SHOW_RESULTS,
    C_PHONE_PREFIX,
    BUTTON_ANIMATION
} from "../../constants/question";
import QuizContacts from "../QuizContacts/QuizContacts";
import { IS_TOUCH_DEVICE, getButtonPopupClassNames } from '../../tools/functions';

class ContactsForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            errorForm: null,
            isTouchMove: false,
        };
        this.onAllSubmitContact = this.onAllSubmitContact.bind(this);
    }

    static propTypes = {
        config: PropTypes.object.isRequired,
        next: PropTypes.func,
        prev: PropTypes.func,
        onChange: PropTypes.func,
        disableNext: PropTypes.bool,
        disableLogo: PropTypes.bool
    };

    onAllSubmitContact() {
        const { next, config } = this.props;
        const contactsWithoutName = config[QF_CONTACTS_LIST].filter(item => item[0] !== "name" && item[1]);
        const hasContacts = _.some(contactsWithoutName, item => item[2]);
        if (!hasContacts) {
            this.setState({
                errorForm: __l("Введите хотя бы 1 из контактов")
            });
        } else {
            this.setState({ errorForm: null });
            if (_.isFunction(next)) {
                next();
            }
        }
    }

    nextHandler = () => {
        const { next, config } = this.props;
        const { isTouchMove } = this.state;

        if (isTouchMove) {
            this.setState({ isTouchMove: false })
            return
        }

        if (config[QF_AT_LEAST_ONE_CONTACT]) {
            this.onAllSubmitContact();
        } else if(_.isFunction(next)) {
            next();
        }

        this.setState({ isTouchMove: false })
    };

    prevHandler() {
        const { prev } = this.props;

        if (_.isFunction(prev)) {
            prev();
        }
    }

    handleOnTouchMove = () => {
        const { isTouchMove} = this.state

        if (!isTouchMove) {
            this.setState({ isTouchMove: true })
        }
    }

    render() {
        const { config, onChange, disableLogo, freePackage, dataForDiscountBlock } = this.props;
        const { errorForm } = this.state;
        const enableMessengers = config[QF_ENABLE_MESSENGERS];
        const buttonAnimation = config[BUTTON_ANIMATION]
        const nextButtonClassNames = getButtonPopupClassNames('next navigation__button custom-res-button', buttonAnimation)

        return (
            <div className="quiz__container">
                <QuizContaner
                    width={12}
                    title={config[QF_QUIZ_TITLE]}
                    question={config[QF_CONTACTS_TITLE]}
                    subTitle={config[QF_CONTACTS_DETAILS]}
                    isContacts
                    errorForm={errorForm}
                    dataForDiscountBlock={dataForDiscountBlock}
                    current={1}
                    total={2}
                    disableLogo={disableLogo}
                >
                    <div>
                        <form
                            id="contacts-form"
                            className={`quiz-form__contacts${enableMessengers ? "-messengers" : ""} d-flex flex-column`}
                        >
                            <QuizContacts
                                contacts={
                                    config[QF_ENABLE_MESSENGERS] ? config[QF_MESSENGERS_LIST] : config[QF_CONTACTS_LIST]
                                }
                                onChange={onChange}
                                messengers={config[QF_ENABLE_MESSENGERS]}
                                phone_prefix={config[C_PHONE_PREFIX]}
                                getResult={config[QF_SHOW_RESULTS] ? this.nextHandler : this.props.getResult}
                                freePackage={freePackage}
                            >
                                <div className="navigation__buttons navigation__buttons-contacts">
                                    <div
                                        onClick={IS_TOUCH_DEVICE ? noop : this.nextHandler}
                                        onTouchEnd={IS_TOUCH_DEVICE ? this.nextHandler : noop}
                                        onTouchMove={IS_TOUCH_DEVICE ? this.handleOnTouchMove : noop}
                                        direction={"next results"}
                                        className={nextButtonClassNames}
                                    >
                                        {config[QF_ALLOW_SKIP_CONTACTS]
                                            ? __l("Пропустить этот шаг")
                                            : config[QF_CONTACTS_BUTTON]}
                                    </div>
                                </div>
                                <div className="contact-row-confidential">
                                    <p className="confidential">{ReactHtmlParser(config[QF_PRIVACY_POLICY_TEXT])}</p>
                                </div>
                            </QuizContacts>
                        </form>
                        <div className="desktop quiz__footer contact-quiz-footer">
                            <div key={"normal_row"} className="desktop quiz__footer">
                                <div className="navigation navigation-contacts">
                                    {!disableLogo && (
                                        <div className="quiz__footer-logo">
                                            <Logo />
                                        </div>
                                    )}
                                    <p className="confidential">{ReactHtmlParser(config[QF_PRIVACY_POLICY_TEXT])}</p>
                                    {/* <p className="confidential">Отправляя форму, вы соглашетесь <br /> <a target={"_blank"} href="https://enquiz.io">с политикой обработки данных</a></p> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </QuizContaner>
            </div>
        );
    }
}

export default ContactsForm;
