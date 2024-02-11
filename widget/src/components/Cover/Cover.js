/**
 * Обложка
 */

import React from "react";
import ReactHtmlParser from "react-html-parser";

import Typewriter from '../Typewriter/Typewriter'
import { getButtonPopupClassNames } from '../../tools/functions'

const Cover = ({
    title,
    subTitle,
    buttonTitle,
    onClick,
    disableLogo,
    buttonAnimation,
    typewriterForTitle,
    showContactInfo,
    companyName,
    descriptionActivity,
    companyPhone,
    openingHours,
    placeAtBottom,
}) => {
    const titleRef = React.createRef()
    const onClickHandler = function () {
        if (typeof onClick === "function") {
            onClick();
        }
    };

    return (
        <div className="container opacity_text hFull cover-content">
            <div className="container_cover" />
            <div className="row text-center align-middle hFull aiCenter jcCenter">
                <div className="cover-content-contacts col-10">
                    {showContactInfo && !placeAtBottom && (
                        <React.Fragment>
                            <div>
                                {companyName && <h5>{companyName}</h5>}
                                {descriptionActivity && <p>{descriptionActivity}</p>}
                            </div>
                            <div>
                                {companyPhone && (
                                    <h5>
                                        <img src={require("../../img/phone-call.svg")} />
                                        <a href={`tel:${companyPhone}`}>{companyPhone}</a>
                                    </h5>
                                )}
                                {openingHours && <p>{openingHours}</p>}
                            </div>
                        </React.Fragment>
                    )}
                </div>
                <div className="col-10 cover-content-block">
                    <div className="subdivtext">
                        <Typewriter title={title} typewriterForTitle={typewriterForTitle}>
                            <h1 ref={titleRef} className="heading__main">{ReactHtmlParser(title)}</h1>
                        </Typewriter>

                        <p className="subheading__main">{ReactHtmlParser(subTitle)}</p>

                        {/* <div className="empty" /> */}
                        <div className="button main__button">
                            <a
                                className={getButtonPopupClassNames('button__popup fancybox', buttonAnimation)}
                                onClick={onClickHandler}
                                href="javascript:;"
                            >
                                {buttonTitle}
                            </a>
                        </div>
                    </div>
                    <div className="subdivtext-logo">
                        {!disableLogo && (
                            <div className="logo-motivator">
                                <p>{__l("Сделано в сервисе")}</p>{" "}
                                <a href={"https://enquiz.io"} target={"_blank"}>
                                    <img src={require("../../img/quiz-footer-logo-dark.png")} />{" "}
                                </a>
                            </div>
                        )}
                    </div>
                </div>
                <div className="cover-content-contacts bottom col-10">
                    {showContactInfo && placeAtBottom && (
                        <React.Fragment>
                            <p>
                                {`${companyName && companyName} ${descriptionActivity && descriptionActivity}`}
                            </p>
                            <p>
                                {companyPhone && <a href={`tel:${companyPhone}`}>{companyPhone}</a>}
                                {' '}
                                {openingHours && openingHours}
                            </p>
                        </React.Fragment>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Cover;
