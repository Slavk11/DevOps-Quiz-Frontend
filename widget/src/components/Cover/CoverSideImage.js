/**
 * Обложка
 */

import React from "react";
import ReactHtmlParser from "react-html-parser";
import { RESIZE_SERVER } from "../../constants/question";
import { getButtonPopupClassNames } from '../../tools/functions'
import Typewriter from '../Typewriter/Typewriter'

const CoverSideImage = ({
    title,
    subTitle,
    buttonTitle,
    onClick,
    image,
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
    const isHasImage = !!image && typeof image === 'string'

    return (
        <div className="container opacity_text hFull cover-content with-img">
            <div className="row text-center align-middle aiCenter jcCenter cover-content-container">
                <div className="cover-content-contacts">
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
                {isHasImage && (
                    <div align="center" className="cover-content-container-img">
                        <img className="img-responsive" src={`${RESIZE_SERVER}/900x/${image.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}`} />
                    </div>
                )}
                <div className="cover-content-right-site">
                    <div className="cover-content-right-site-aside">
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
                    {!disableLogo && (
                        <React.Fragment>
                            <div className="logo-motivator desk-log">
                                <p>{__l("Сделано в сервисе")}</p>{" "}
                                <a href={"https://enquiz.io"} target={"_blank"}>
                                    <img src={require("../../img/enquiz-logo.svg")} />{" "}
                                </a>
                            </div>
                            <div className="logo-motivator mobile-log">
                                <p>{__l("Сделано в сервисе")}</p>{" "}
                                <a href={"https://enquiz.io"} target={"_blank"}>
                                    <img src={require("../../img/quiz-footer-logo-dark.png")} />{" "}
                                </a>
                            </div>
                        </React.Fragment>
                    )}
                </div>
                <div className="cover-content-contacts bottom-with-img">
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

export default CoverSideImage;
