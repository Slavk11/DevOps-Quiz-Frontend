/**
 * Обертка для вопросов
 */

import React from "react";

const Container = ({ children, className, isQuizExtended }) => {
    if (isQuizExtended) {
        return (
            <div key={"container"} className="container motivator" style={{ display: "flex" }}>
                <div className={`motivator-header subdivtext_motivator ${className}`} style={{ margin: "auto" }}>
                    {children}
                </div>
            </div>
        );
    } else {
        return (
            <div key={"contaner"} className="quiz quiz-modal">
                <div className={`quiz-modal__container container ${className ? className : ""}`}>{children}</div>
            </div>
        );
    }
};

export default Container;
