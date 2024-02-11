/**
 * Контрол выбора файла
 */

import React from "react";
import _ from "lodash";
import img from "../../img/upload.png";
import fileIcon from "../../img/file.svg";
import close from "../../img/close.svg";
import { QF_VALUE } from "../../constants/question";

const SelectFile = ({ file, onChange, percent, config, index, removeFile, onDrop }) => {
    const id = _.uniqueId("select_file_");

    let fileUploaded = null;
    if (!_.isUndefined(config[QF_VALUE])) {
        if (!_.isUndefined(config[QF_VALUE][index])) {
            if (!_.isUndefined(config[QF_VALUE][index][QF_VALUE].url)) {
                fileUploaded = true;
            }
        }
    }

    const removeBtn = fileUploaded ? (
        <img src={close} className="icon-remove" alt="x" onClick={() => removeFile()} />
    ) : null;

    return (
        <div className={`row file-item ${!file ? "upoad-button" : "uploading-file"}`} key={`file_${index}`}>
            <div
                onDragOver={e => {
                    e.preventDefault();
                }}
                onDrop={onDrop}
            >
                <label className="file" htmlFor={id} key={"sf_select"}>
                    <input name="file" id={id} type="file" onChange={onChange} />
                    <span className="button__file">
                        {file ? (
                            <div className="upload_file_box">
                                <div className="file_name">{file.name}</div>
                                <div className="col-sm-1 col-md-1 col-2">{removeBtn}</div>
                            </div>
                        ) : (
                            <React.Fragment>
                                <svg
                                    height="27"
                                    viewBox="0 0 512 512"
                                    width="27"
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="upload-icon"
                                >
                                    <g id="Solid">
                                        <path
                                            className="upload"
                                            d="m239.029 384.97a24 24 0 0 0 33.942 0l90.509-90.509a24 24 0 0 0 0-33.941 24 24 0 0 0 -33.941 0l-49.539 49.539v-262.059a24 24 0 0 0 -48 0v262.059l-49.539-49.539a24 24 0 0 0 -33.941 0 24 24 0 0 0 0 33.941z"
                                        />
                                        <path
                                            className="upload"
                                            d="m464 232a24 24 0 0 0 -24 24v184h-368v-184a24 24 0 0 0 -48 0v192a40 40 0 0 0 40 40h384a40 40 0 0 0 40-40v-192a24 24 0 0 0 -24-24z"
                                        />
                                    </g>
                                </svg>
                                {__l("Добавить файл")}
                            </React.Fragment>
                        )}
                    </span>
                </label>
                {!file && (
                    <React.Fragment>
                        <span className="uploading-file">{__l("Нажмите, чтобы загрузить файл")}</span>
                        <p className="uploading-file">{__l("или перетяните файл в это поле")}</p>
                    </React.Fragment>
                )}
                {percent ? (
                    <div className="progressbar__wrapper" key={"sf_progressbar"} style={{ height: "18px" }}>
                        <div className="progressbar">
                            <span
                                style={{
                                    width: `${percent}%`
                                }}
                            />
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

module.exports = SelectFile;
