/**
 * Заголовок теста
 */

import React from "react";
import ReactHtmlParser from "react-html-parser";
import ProgressBar from "../ProgressBar/ProgressBar";

const QuizTitle = ({ children, dataForDiscountBlock, total, current, isShowSale, isShowDiscountBlock }) => {
    const regex = /(<([^>]+)>)/gi;
    const result = children.replace(regex, "");
    let discountBlock;
    if (dataForDiscountBlock) {
        let { discountVisiable, discountLabel, discountTitle } = dataForDiscountBlock;
        discountLabel = discountLabel && typeof discountLabel === "string" && discountLabel.replace(" ", "");

        discountBlock =
            dataForDiscountBlock && discountVisiable && discountLabel ? (
                <div className="discount__wrapper d-flex justify-content-between flex-wrap">
                    <p className="discount__heading  d-flex justify-content-center align-items-center">
                        {discountTitle && discountTitle.toLowerCase() !== "скидка"
                            ? discountTitle
                            : ReactHtmlParser(__l("Cкидка:  "))}{" "}
                        <span className="percent-sale">{` ${discountLabel}`}</span>
                    </p>
                </div>
            ) : null;
    }

    return total !== undefined && current !== undefined ? (
        <div className="quiz__title  align-items-center">
            {!isShowSale && <ProgressBar total={total} current={current + 1} discountBlock={discountBlock} />}
            {((discountBlock && isShowSale) || (isShowDiscountBlock && discountBlock)) && (
                <div className="quiz__discount top">{discountBlock}</div>
            )}
        </div>
    ) : null;
};

module.exports = QuizTitle;
