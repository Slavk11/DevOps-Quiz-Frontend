import React from 'react';
import {BellIcon} from "../icons";
import classNames from 'classnames';
import Loading from './assets/loading.gif';

export const SystemMessage = ({ message, timeForWaiting, className, isSpinner = true }) => {
    const timeForWaitingConverted = (time) => {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        return `${minutes < 1 ? '' : minutes + 'мин'} ${seconds}с.`;
    };

    return (
      <div className={classNames("message-block", "message-block__system", className)} >
          <h1 className="message-block__title"><span className="message-block__bell"><BellIcon /></span>{message.messageText} {message.type === 'chat_not_taken' && timeForWaitingConverted(timeForWaiting)}</h1>
          {isSpinner && <p className="message-block__title_description">Пожалуйста, не закрывайте страницу.</p>}
          {isSpinner && <img src={Loading} alt="spinner"/>}
      </div>
    );
};
