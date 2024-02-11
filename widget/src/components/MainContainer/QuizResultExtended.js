import React from "react";
import Logo from "../Logo/QuizLogoExtended";

import { RESIZE_SERVER } from "../../constants/question";
import ReactHtmlParser from "react-html-parser";

//TODO refactoring
const getStyle = (resultImage, backgroundImage, backgroundColor, textColor) => {
    const isHasResultImage = !!resultImage && typeof resultImage === 'string'
    const showResultImage = isHasResultImage ? (
        <style
            dangerouslySetInnerHTML={{
                __html: [
                    ".quiz-result-view:before {",
                    "  background-image: url(" + RESIZE_SERVER + "/230x/" + resultImage.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net") + ");",
                    "}"
                ].join("\n")
            }}
        />
    ) : (
        <style
            dangerouslySetInnerHTML={{
                __html: [".quiz-result-view:before {", "  content: none;", "}"].join("\n")
            }}
        />
    );
    const mainContainer = document.getElementById("main-section-motivator");
    const isHasBackgroundImage = !!backgroundImage && typeof backgroundImage === 'string'
    if (isHasBackgroundImage) {
        mainContainer.style.background = `url(${backgroundImage.replace("s3-eu-west-2.amazonaws.com", "storage.yandexcloud.net")}) center center / cover no-repeat fixed`;
    } else {
        mainContainer.style.backgroundColor = backgroundColor;
    }

    mainContainer.style.color = textColor;

    return showResultImage;
};

const QuizResultExtended = ({
    title,
    description,
    backgroundImage,
    resultImage,
    backgroundColor,
    textColor,
    disableLogo,
    buttonNext
}) => {
    let style = getStyle(resultImage, backgroundImage, backgroundColor, textColor);

    return (
        <div className="result-extended">
            <div className="motivator-result-description">
                <p className="motivator-title">{ReactHtmlParser(title)}</p>
                <span>{ReactHtmlParser(description)}</span>
                {style}
            </div>
            {buttonNext ? buttonNext : " "}
        </div>
    );
};

export default QuizResultExtended;
