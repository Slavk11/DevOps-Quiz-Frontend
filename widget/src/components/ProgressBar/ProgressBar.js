/**
 * Прогрессбар выполнения теста
 */

import React from "react";

const ProgressBar = ({ total, current, discountBlock }) => {

    return (typeof total === 'number' && typeof current === 'number') ? (
        <div className={`progressbar__wrapper ${!discountBlock ? 'full-width' : ''}`}>
            <p className="progressbar__description text-left">
                {__l("Готово")}: {Math.round(current/total*100)}%
            </p>
            <div className="progressbar">
                <span
                    style={{
                        width: `${(current / total) * 100}%`
                    }}
                />
            </div>
        </div>
    ) : null;
};

module.exports = ProgressBar;
