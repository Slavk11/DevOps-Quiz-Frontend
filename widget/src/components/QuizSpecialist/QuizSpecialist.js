/**
 * Блок специалиста и скидки
 */

import React from "react";
import { RESIZE_SERVER } from "../../constants/question";
import cn from "classnames";
import { CSSTransitionGroup } from "react-transition-group";

const QuizSpecialist = ({
    image,
    name,
    role,
    specVisible,
    description
}) => {
    const wrapperStyle = cn([
        "column__right col-12 col-lg-3 col-md-12 d-flex flex-column justify-content-between right-block padding-0",
        { border: false }
    ]);
    const isHasImage = !!image && typeof image === 'string'

    return (
        <CSSTransitionGroup
            component={"div"}
            transitionName="fade"
            transitionAppear={true}
            transitionAppearTimeout={500}
            transitionEnterTimeout={500}
            transitionLeaveTimeout={300}
        >
            {specVisible ? (
                <div className="specialist__wrapper d-lg-block d-flex justify-content-between flex-wrap">
                    <div className="specialist">
                        {isHasImage && (
                            <img src={`${RESIZE_SERVER}/250x250/${image.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}`} alt="" className="specialist__avatar" />
                        )}
                        <div className="specialist__info">
                            <p className="specialist__name">{name}</p>
                            <p className="specialist__role">{role}</p>
                        </div>
                    </div>
                    <p className="specialist__description">{description}</p>
                </div>
            ) : null}
        </CSSTransitionGroup>
    );
};

export default QuizSpecialist;
