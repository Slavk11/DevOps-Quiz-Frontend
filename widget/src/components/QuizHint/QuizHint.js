/**
 * Блок коментария
 */
import React, { Component } from "react";
import cn from "classnames";
import PropTypes from "prop-types";
import { CSSTransitionGroup } from "react-transition-group";
import { RESIZE_SERVER } from "../../constants/question";
import ReactHtmlParser from "react-html-parser";
import AnimationContainer from '../QuizContainer/AnimationContainer';

class QuizHint extends Component {
    static propTypes = {
        width: PropTypes.number,
        text: PropTypes.string,
        image: PropTypes.string,
        subTitle: PropTypes.string,
    };

    render() {
        const { width, text, image, subTitle } = this.props;
        const isHasImage = !!image && typeof image === 'string'

        return (
            <AnimationContainer>
                <div className="hint__wrapper">
                    {isHasImage ? (<img src={`${RESIZE_SERVER}/900x/${image.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}`} alt="" />) : null}
                    {text ?
                        (<p className={text ? 'hint__subtitle' : ''}><span >{ReactHtmlParser(text)}</span></p>) :
                        <p className={subTitle ? 'hint__subtitle' : ''}><span>{ReactHtmlParser(subTitle)}</span></p>}
                </div>
            </AnimationContainer>
        );
    }
}

export default QuizHint;
