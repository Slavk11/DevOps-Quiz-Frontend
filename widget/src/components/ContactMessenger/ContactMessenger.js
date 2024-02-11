import React from "react";
import cn from "classnames";

const ContactMessenger = ({ icon, name, style, link, getResult }) => {
    return (
        <a href={link} target="_blank" className={style} onClick={getResult}>
            <div className={'messenger'}>
                <i className={icon} /> <span className={"messenger__name"}>{name}</span>
            </div>
        </a>
    );
};

const CIMTelegram = ({ value, getResult }) => {
    const iconType = cn(["fa__messengers"].concat(["fab", "fa-telegram-plane"]));
    const messengerName = "Telegram"
    const style = cn(["contacts__messenger"].concat(["messenger-telegram"]));
    const link = `https://t.me/${value}`
    return (
        <ContactMessenger icon={iconType} value={value} name={messengerName} style={style} link={link} getResult={getResult} />
    );
};

const CIMViber = ({ value, getResult }) => {
    const iconType = cn(["fa__messengers"].concat(["fab", "fa-viber"]));
    const messengerName = "Viber"
    const style = cn(["contacts__messenger"].concat(["messenger-viber"]));
    const link = `viber://contact?number=${value}`
    return (
        <ContactMessenger icon={iconType} value={value} name={messengerName} style={style} link={link} getResult={getResult} />
    );
};

const CIMWhatsapp = ({ value, getResult }) => {
    const iconType = cn(["fa__messengers"].concat(["fab", "fa-whatsapp"]));
    const messengerName = "WhatsApp"
    const style = cn(["contacts__messenger"].concat(["messenger-whatsapp"]));
    const link = `https://wa.me/${value}`
    return (
        <ContactMessenger icon={iconType} value={value} name={messengerName} style={style} link={link} getResult={getResult} />
    );
};

const CIMMessenger = ({ value, getResult }) => {
    const iconType = cn(["fa__messengers"].concat(["fab", "fa-facebook-messenger"]));
    const messengerName = "Messenger"
    const style = cn(["contacts__messenger"].concat(["messenger-facebook"]));
    const link = `https://m.me/${value}`
    return (
        <ContactMessenger icon={iconType} value={value} name={messengerName} style={style} link={link} getResult={getResult} />
    );
};

const CIMVk = ({ value, getResult }) => {
    const iconType = cn(["fa__messengers"].concat(["fab", "fa-vk"]));
    const messengerName = "ВКонтакте"
    const style = cn(["contacts__messenger"].concat(["messenger-vk"]));
    const link = `https://vk.com/${value}`
    return (
        <ContactMessenger icon={iconType} value={value} name={messengerName} style={style} link={link} getResult={getResult} />
    );
};

const CIMInstagram = ({ value, getResult }) => {
    const iconType = cn(["fa__messengers"].concat(["fab", "fa-instagram"]));
    const messengerName = "Instagram"
    const style = cn(["contacts__messenger"].concat(["messenger-instagram"]));
    const link = `https://instagram.com/${value}`
    return (
        <ContactMessenger icon={iconType} value={value} name={messengerName} style={style} link={link} getResult={getResult} />
    );
};

export default ContactMessenger;
export { CIMViber, CIMTelegram, CIMWhatsapp, CIMMessenger, CIMVk, CIMInstagram };
