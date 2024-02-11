/**
 * Генератор набора контролов ввода контактов
 */

import React from "react";
import { CIName, CIPhone, CIEMail, CITelegram, CISkype, CIWhatsapp, CIViber } from "../ContactInput/ContactInput";
import { CIMTelegram, CIMWhatsapp, CIMViber, CIMMessenger, CIMVk, CIMInstagram } from "../ContactMessenger/ContactMessenger";
import _ from "lodash";
import $ from "jquery";
import { C_REQUIRED } from "../../constants/question"


const types = {
    name: CIName,
    phone: CIPhone,
    email: CIEMail,
    whatsapp: CIWhatsapp,
    telegram: CITelegram,
    viber: CIViber,
    skype: CISkype
};

const messengerTypes = {
    telegram: CIMTelegram,
    viber: CIMViber,
    messenger: CIMMessenger,
    whatsapp: CIMWhatsapp,
    vkontakte: CIMVk,
    instagram: CIMInstagram,
};


const QuizContacts = ({ contacts, onChange, phone_prefix, messengers, getResult, freePackage, children }) => {

    let controls = [];

    const onChangeHandler = (type, event) => {
        const item = $(event.currentTarget || event.target);
        if (_.isFunction(onChange)) {
            onChange(type, item.val());
        }
    };

    const onChangePhoneHandler = (type, value, mask) => {
        if (_.isFunction(onChange)) {
            onChange(type, value, mask);
        }
    };

    _.each(contacts, item => {

        const type = item[0];
        const required = item[1];

        const value = item[2] || "";
        const mask = item[3] || "";

        let Control = types[type];
        let Link = messengerTypes[type];

        if (!Control && !Link) return null;
        if (!required) return null;

        controls.push(
            messengers ? (
                <div className="contact-row" key={`q_contol_${type}`}>
                    <Link value={value} getResult={getResult} />
                </div>) :
                (<div className="contact-row" key={`q_contol_${type}`}>
                    <Control required={required === C_REQUIRED} phone_prefix={phone_prefix} onChange={_.partial(onChangeHandler, type)} onChangePhone={onChangePhoneHandler} value={value || ""} mask={mask} type={type} />
                </div>)
        );
    });

    controls.push(children);

    return (
        <div className="col-12">
            {!freePackage && messengers ?
                (<div style={{ color: 'black' }}>
                    Режим отправки в мессенджеры доступен только для  пакетов PRO или Безлимитных
                </div>) : (<div className="row contacts-side">{controls}</div>)}
        </div>
    );
};

export default QuizContacts;
