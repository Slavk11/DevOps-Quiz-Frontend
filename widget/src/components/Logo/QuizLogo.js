import React from "react";
import img from "../../img/logo.png";
import cn from "classnames";
import _ from "lodash";
import { LogoImage } from "../vectorImages/index";

const Logo = ({ modile }) => {
    const classes = cn([
        { "quiz__logo-mobile d-sm-block d-md-none": modile },
        { "quiz__logo d-sm-none d-md-block img-responsive": !modile }
    ]);

    return (
        // <a href={"https://enquiz.io"} target={"_blank"} >
        //     <img src={img}  alt="" className={classes} />
        // </a>
        <div className="logo-text">
            <p>{__l("Сделано в сервисе")}</p> <a href={"https://enquiz.io"} target={"_blank"}><img src={require('../../img/quiz-footer-logo.svg')}/> </a>
        </div>
    );
};

export default Logo;
