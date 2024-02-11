import React from "react";
import _ from "lodash";

const Logo = () => {
    return (
        <div className="logo-text">
            <p>{__l("Сделано в")}</p><a href={"https://enquiz.io"} target={"_blank"}>Enquiz</a>
        </div>
    );
};

export default Logo;
