import React from "react";
import { storiesOf } from "@storybook/react";
import { action } from "@storybook/addon-actions";
import "../../css/main.sass";
import {
    CIName,
    CIPhone,
    CIEMail,
    CISkype,
    CITelegram,
    CIWhatsapp
} from "./ContactInput";

storiesOf("Контакты", module).add("тест", () => {
    return (
        <div className="quiz-form__contacts d-flex flex-column">
            <div className="col-12">
                <div className="col padding-0">
                    <CIName onChange={action("changed")} required={true} />
                </div>
                <div className="col padding-0">
                    <CIPhone onChange={action("changed")} required={true} />
                </div>
                <div className="col padding-0">
                    <CIEMail onChange={action("changed")} required={true} />
                </div>
                <div className="col padding-0">
                    <CISkype onChange={action("changed")} />
                </div>
                <div className="col padding-0">
                    <CIWhatsapp onChange={action("changed")} />
                </div>
                <div className="col padding-0">
                    <CITelegram onChange={action("changed")} />
                </div>
            </div>
        </div>
    );
});
