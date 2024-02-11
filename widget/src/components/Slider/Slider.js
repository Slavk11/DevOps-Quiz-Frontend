/**
 * Контрол слайден картинок
 */

import React from "react";
import _ from "lodash";
import cn from "classnames";
import { Tooltip } from "react-tippy";
import noop from 'lodash/noop'
import "react-tippy/dist/tippy.css";

import { RESIZE_SERVER } from "../../constants/question";
import { IS_TOUCH_DEVICE } from '../../tools/functions';

class Slide extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            showToolTip: true,
            isTouchMove: false
        };
    }

    componentDidMount() {
        const windowInnerWidth = window.innerWidth;
        if (windowInnerWidth <= 767) {
            this.setState({ showToolTip: false });
        } else if (windowInnerWidth > 767) {
            this.setState({ showToolTip: true });
        }
        window.addEventListener("resize", () => {
            const windowInnerWidth = window.innerWidth;
            if (this.state.showToolTip && windowInnerWidth <= 767) {
                this.setState({ showToolTip: false });
            } else if (!this.state.showToolTip && windowInnerWidth > 767) {
                this.setState({ showToolTip: true });
            }
        });
    }

    handleOnClick = (e) => {
        const { value, onChange } = this.props
        const { isTouchMove} = this.state
        const { target } = e
        const { tagName, value: targetValue } = target

        if (!isTouchMove) {
            tagName === 'INPUT'
                ? onChange(targetValue.length ? targetValue : true)
                : onChange(!value)
        }

        this.setState({ isTouchMove: false })
    }

    handleOnTouchMove = () => {
        const { isTouchMove} = this.state

        if (!isTouchMove) {
            this.setState({ isTouchMove: true })
        }
    }

    render() {
        const { title, image, onChange, value, multiple, index, onLeave, hintAnswer } = this.props;
        const { showToolTip } = this.state;
        const id = _.uniqueId("quiz_swipe_slide_");
        const imageUrl = !image ? "https://show.enquiz.io/js/placeholder.png" : image
        const checked = value && value.id === index;
        const isHasImageUrl = !!imageUrl && typeof imageUrl === 'string'

        return (
            <Tooltip
                title={hintAnswer}
                position="top"
                hideOnClick={false}
                className="workplace"
                style={{ display: "inline-block", color: "black" }}
                arrow
                disabled={showToolTip}
            >
                <div
                    key={id}
                    className={`workplace-group form-group ${checked ? 'active' : ''}`}
                    style={{ color: "black" }}
                    onClick={IS_TOUCH_DEVICE ? noop : this.handleOnClick}
                    onTouchEnd={IS_TOUCH_DEVICE ? this.handleOnClick : noop}
                    onTouchMove={IS_TOUCH_DEVICE ? this.handleOnTouchMove : noop}
                >
                    <div>
                        {isHasImageUrl && (
                            <img
                                className="workplace__image"
                                src={`${RESIZE_SERVER}/350x/${imageUrl.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}`}
                                alt=""
                                onMouseLeave={onLeave}
                            />
                        )}
                        <input
                            className="workplace__input"
                            type={multiple ? "checkbox" : "radio"}
                            name="workplace"
                            id={id}
                            checked={value || ""}
                            value={value || ""}
                            onChange={onChange}
                        />
                        {checked && <span className="workplace__checker" />}
                    </div>
                    <p className="workplace__description">{title}</p>
                </div>
            </Tooltip>
        );
    }
}

const Slider = ({ children, wide }) => {
    const params = {
        setWrapperSize: true,
        effect: "slide",
        slidesPerView: 3,
        containerClass: cn([
            "swiper-container",
            "quiz-form__workplace",
            { "swiper-container-wide": _.isUndefined(wide) || wide === true },
            { "swiper-container-narrow": _.isBoolean(wide) && wide === false }
        ]),
        scrollbar: {
            el: ".swiper-scrollbar",
            hide: false,
            draggable: true
        },
        breakpoints: {
            640: {
                slidesPerView: 2,
                spaceBetween: 1
            }
        },
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev"
        },
        renderPrevButton: () => (
            <div className="swiper-button-prev">
                <i className="fa fa-arrow-left" style={{ fontSize: "20px", verticalAlign: "middle" }} />
            </div>
        ),
        renderNextButton: () => (
            <div className="swiper-button-next">
                <i className="fa fa-arrow-right" style={{ fontSize: "20px", verticalAlign: "middle" }} />
            </div>
        )
    };

    return <div className="image-container">{children || null}</div>;
};

export { Slider, Slide };
