/**
 * Поле ввода контакта
 */

import React, { Component } from "react";
import cn from "classnames";
import PhoneInput from 'react-phone-input-2';

import 'react-phone-input-2/lib/style.css';
import { getPattern } from "../../tools/functions";


const ContactInput = ({ icon, required, value, onChange, type, name, placeholder, idForFocus }) => {
    return (
        <div className="form-group">
            <p>{placeholder}</p>
            <input
                id={idForFocus}
                className="contacts__input"
                type={type || "text"}
                name={name || null}
                placeholder={placeholder}
                required={required || null}
                value={value || ""}
                onChange={onChange}
            />
        </div>
    );
};

const CIName = ({ onChange, required, value }) => {
    return (
        <ContactInput
            icon={["far", "fa-user-circle"]}
            required={required}
            onChange={onChange}
            name={"name"}
            value={value}
            placeholder={__l("Ваше имя")}
        />
    );
};

class CIPhone extends Component {
    constructor(props) {
        super(props);
        this.state = {
            phone: ''
        };
    }

    render() {
        const { onChangePhone, type, placeholder, required, value, mask, phone_prefix } = this.props;
        const format = mask || "+. (...) ...-..-..";
        const pattern = getPattern(format);

        return (
            <div className="form-group contacts__input_phone">
                <p>{placeholder || __l("Телефон")} </p>
                <PhoneInput
                    id={`${type}-form-control`}
                    value={value || phone_prefix}
                    country={phone_prefix === '+1' ? 'us' : (phone_prefix || 'ru')}
                    onChange={(phone, country) => onChangePhone(type, phone, country.format)}
                    placeholder={placeholder || '+7-800-555-35-35'}
                    inputProps={required ? { required: required, pattern: pattern } : { required: required }}
                    enableAreaCodes
                />
            </div>
        );
    }
};

const CIEMail = ({ onChange, required, value, idForFocus }) => {
    return (
        <ContactInput
            idForFocus={idForFocus}
            icon={["far", "fa-envelope"]}
            required={required}
            onChange={onChange}
            name={"email"}
            type={"email"}
            placeholder={"E-mail"}
            value={value}
        />
    );
};

const CISkype = ({ onChange, required, value, idForFocus }) => {
    return (
        <ContactInput
            idForFocus={idForFocus}
            icon={["fab", "fa-skype"]}
            required={required}
            onChange={onChange}
            name={"skype"}
            placeholder={"Skype"}
            value={value}
        />
    );
};

const CITelegram = ({ onChangePhone, required, value, phone_prefix, mask }) => {
    return (
        <CIPhone onChangePhone={onChangePhone} type="telegram" placeholder="Telegram" required={required} value={value} mask={mask} phone_prefix={phone_prefix} />
    );
};

const CIWhatsapp = ({ onChangePhone, required, value, phone_prefix, mask }) => {
    return (
        <CIPhone onChangePhone={onChangePhone} type="whatsapp" placeholder="WhatsApp" required={required} value={value} mask={mask} phone_prefix={phone_prefix} />
    );
};

const CIViber = ({ onChangePhone, required, value, phone_prefix, mask }) => {
    return (
        <CIPhone onChangePhone={onChangePhone} type="viber" placeholder="Viber" required={required} value={value} mask={mask} phone_prefix={phone_prefix} />
    );
};

export default ContactInput;
export { CIName, CIPhone, CIEMail, CISkype, CITelegram, CIWhatsapp, CIViber };
