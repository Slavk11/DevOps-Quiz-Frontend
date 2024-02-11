/**
 * Кнопка перехода
 */
import React from "react";
import cn from "classnames";
import leftArrow from "../../img/left-arrow.svg";
import { getButtonPopupClassNames } from "../../tools/functions";

const Button = ({ children, click, direction, disabled, class_name, buttonAnimation }) => {
    const buttonClassName = getButtonPopupClassNames(
        cn("navigation__button", direction, class_name),
        !disabled && !!buttonAnimation ? buttonAnimation : ""
    );

    return (
        <button onClick={click} className={buttonClassName} disabled={disabled || null}>
            {/* <i class="fas fa-long-arrow-alt-left prev_icon"/> */}
            <img className="prev_icon" src={leftArrow} style={{ width: "20px" }} />
            <span className="navigation__button--text">{children}</span>
            {direction === "next" && <i className="fas fa-long-arrow-alt-right" />}
        </button>
    );
};

module.exports = Button;
