import * as types from "../constants/actionTypes";
import queryString from "query-string";
import $ from "jquery";
import Cookies from 'universal-cookie';
import { QF_DISABLE_LOGO, RCP_URL, RT_FORCE_DISABLE_RESULTS } from "../constants/question";
import { uploadFile, sendMessage } from "../tools/functions";
import { AE_START_SEND } from "../constants/actionTypes";
import { Base64 } from "js-base64";

const cookies = new Cookies();

/**
 * Загрузка конфига quiz-а
 * @returns {{type: string, data}}
 */
export const loadConfig = () => {
    //моя тестовая идешка tillnsy
    return dispatch => {
        const url = location.pathname;
        let ref = "";
        const paramsRegex = /\/(q|template)\/([\w]+)/i;
        const methods = {
            q: "Quiz.GetQuiz",
            template: "Quiz.GetQuizTemplate"
        };
        const params = {
            q: "hash",
            template: "id"
        };
        const hash = {
            mode: "q",
            id: ""
        };
        if (paramsRegex.test(url)) {
            const res = url.match(paramsRegex);
            hash.id = res[2];
            hash.mode = res[1];
        } else {
            const t = queryString.parse(location.hash);
            hash["id"] = t["id"] || "";
            hash["mode"] = t["mode"] || "q";
            ref = t["ref"] || "";
        }

        if (_.isEmpty(hash.id)) {
            dispatch({
                type: types.AE_CONFIG_LOADED,
                data: "",
                quizSettings: null,
                id: hash.id || "",
                revision_id: "",
                disableLogo: false,
                disableResult: false,
                ref: "",
                sessionId: "",
                state: "",
                contacts: null,
                roistatCookie: null,
            });
        } else {
            $.ajax({
                url:RCP_URL,
                method: 'POST',
                data:{
                    service: "go.micro.srv.quiz",
                    method: methods[hash.mode],
                    request: JSON.stringify({ [params[hash.mode]]: hash.id })
                },
                headers: {
                    "Authorization": getToken(),
                },
                success: result => {
                    const data = JSON.parse(result.json_data);
                    const settings = JSON.parse(result.chatbot_settings);
                    const hasUnlimitedPackage = result.has_unlimited_package;

                    dispatch({
                        type: types.AE_CONFIG_LOADED,
                        data: data,
                        quizSettings: settings,
                        id: hash.id,
                        hasUnlimitedPackage: hasUnlimitedPackage,
                        revision_id: result["revision_id"] || "",
                        disableLogo: result[QF_DISABLE_LOGO] || false,
                        disableResult: result[RT_FORCE_DISABLE_RESULTS] || false,
                        ref: ref === "" ? ref : Base64.decode(ref),
                        sessionId: result["id"],
                        state: result["state"],
                        contacts: null,
                        roistatCookie:  null,
                        has_contact_free_package: result.has_contact_free_package || false
                    });
                }
            })
        }
    };
};

export const getToken = () => {
    return cookies.get('token')
}

/**
 * Если опрос запущен в ифрейме то конфиг уже получен лоадером и его надо спросить у него
 */
export const askConfig = () => {
    return dispatch => {
        (() => {
            const def = $.Deferred();

            $(window).on("message", function(e) {
                const event = e.originalEvent;
                if (!_.isUndefined(event.data["f"]) && event.data["f"] === "configData") {
                    def.resolve(event.data.data);
                }
            });

            return def.promise();
        })().done(result => {
            const data = JSON.parse(result.json_data);
            
            const settings = JSON.parse(result.chatbot_settings || "{}");
            const hasUnlimitedPackage = result.has_unlimited_package;
            $(window).off("message");
            dispatch({
                type: types.AE_CONFIG_LOADED,
                data: data,
                hasUnlimitedPackage: hasUnlimitedPackage,
                quizSettings: settings,
                id: result.unique_hash,
                revision_id: result["revision_id"] || "",
                disableLogo: result[QF_DISABLE_LOGO] || false,
                disableResult: result[RT_FORCE_DISABLE_RESULTS] || false,
                ref: result["ref"],
                sessionId: result["id"],
                state: result["state"],
                contacts: result["contacts"] || null,
                roistatCookie: result["roistat_cookie"] || null,
                has_contact_free_package: result["has_contact_free_package"]
            });
        });
        sendMessage(JSON.stringify({ f: "getResponse" }));
    };
};

/**
 * Следующий вопрос
 * @param start - передается если это старт показа с обложки
 * @returns {{type: string}}
 */
export const next = (start) => {
    if (start) {
        sendMessage(JSON.stringify({ f: "coverStartQuiz", id:start }));
    }
    return {
        type: types.AE_QNEXT
    };
};

/**
 * Ожидание события закрытия попапа для типа размещения опроса build in dialog
 * @returns {Function}
 */
export const bidWaitClose = () => {
    return dispatch => {
        (() => {
            const def = $.Deferred();

            dispatch({
                type: types.AE_BID_CLOSE_WATING
            });

            $(window).on("message", function(e) {
                const event = e.originalEvent;
                if (!_.isUndefined(event.data["f"]) && event.data["f"] === "popupBuildInClose") {
                    def.resolve();
                }
            });

            return def.promise();
        })().done(() => {
            $(window).off("message");
            dispatch({
                type: types.AE_BID_CLOSE
            });
        });
    };
};

/**
 * Предыдущий вопрос
 * @returns {{type: string}}
 */
export const prev = () => {
    return {
        type: types.AE_QPREV
    };
};

/**
 * Загрузка файла после выбора и надатия батона дальше
 * @param value
 * @returns {Function}
 */
export const fileUpload = (value, fileCount) => {
    return dispatch => {
        uploadFile(value, event => {
            dispatch({
                type: types.AE_UPLOAD_PROGRESS,
                percent: Math.round((event.loaded * 100) / event.total)
            });
        })
            .done(result => {
                dispatch({
                    type: types.AE_UPLOADED,
                    id: fileCount,
                    value: { name: value["name"], url: result.Url || "upload_error" }
                });
            })
            .fail(() => {
                dispatch({
                    type: types.AE_UPLOADED,
                    value: { name: "upload_error", url: "upload_error" }
                });
            });
    };
};

/**
 *  Выбор ответа
 * @param id
 * @param value
 * @returns {Function}
 */
export const change = (id, value) => {
    return {
        type: types.AE_CHANGE,
        id: id,
        value: value
    };
};

/**
 * Ввод контактных данных
 * @param id
 * @param value
 * @returns {{type: string, id: *, value: *}}
 */
export const changeContact = (id, value, mask) => {
    return {
        type: types.AE_CHANGE_CONTACT,
        id: id,
        value: value,
        mask: mask
    };
};

let timer = null;

/**
 * Навели мышкой на ответ
 * @param id
 * @returns {{type: string, id: *}}
 */
export const aHover = id => {
    if (timer) {
        clearTimeout(timer);
        timer = null;
    }
    return {
        type: types.AE_ANSWER_HOVER,
        id: id
    };
};

/**
 * Курсор ушел с ответа
 * @returns {{type: string}}
 */
export const aLeave = () => {
    return dispatch => {
        timer = setTimeout(() => {
            dispatch({
                type: types.AE_ANSWER_LEAVE
            });
        }, 200);
    };
};

/**
 * Отправка прогресса выполнения теста
 * @param request
 * @param isResult
 * @returns {Function}
 */
export const sendProgress = (request, isResult = false) => {
    return dispatch => {
        dispatch({
            type: types.AE_SEND_PROGRESS,
            isResult: isResult
        });
        $.ajax({
            url: RCP_URL,
            method: 'POST',
            data: {
                service: "go.micro.srv.leads",
                method: "Leads.SaveLead",
                request: request,
            },
            headers: {
                "Authorization": getToken(),
            },
            success: result => {
                    dispatch({
                    type: types.AE_SENDED_PROGRESS,
                    id: result.id || ""
                });
            }
        })
    };
};

/**
 * Отправка сообщения о старте отпроса
 * @param hash
 * @returns {Function}
 */
export const sendStart = hash => {
    return dispatch => {
        dispatch({ type: AE_START_SEND });
        $.ajax({
            url: RCP_URL,
            method: 'POST',
            data: {
                service: "go.micro.srv.quiz",
                method: "Quiz.UpdateData",
                request: JSON.stringify({
                    hash: hash,
                    visits: true,
                })
            },
            headers: {
                "Authorization": getToken(),
            }
        })
    };
};

/**
 * Для плавающих квизов сообщение что их открыли
 * @returns {Function}
 */
export const quizWillShow = () => {
    return dispatch => {
        (() => {
            dispatch({
                type: types.AE_WAITSHOW
            });
            const def = $.Deferred();

            $(window).on("message", function(e) {
                const event = e.originalEvent;
                if (!_.isUndefined(event.data["f"]) && event.data["f"] === "sendFloatStat") {
                    def.resolve();
                }
            });

            return def.promise();
        })().done(() => {
            $(window).off("message");
            dispatch({
                type: types.AE_SHOW
            });
        });
    };
};

/**
 * Определение показа обычного или расширенного результата
 * @returns {Function}
 */

export function checkResult(extendedType) {
    return dispatch => {
        dispatch({
            type: types.AE_CHECK_RESULT,
            extended: extendedType
        });
    };
}

/**
 * Изменения количества файлов в ответе
 *
 * @param {*} fileCount
 * @param {*} type
 */

export function countFile(fileCount, type = 'plus') {
    const minus = fileCount === 0 ? fileCount : fileCount - 1;
    const plus = fileCount < 4 ? fileCount + 1 : fileCount;
    return dispatch => {
        dispatch({
            type: types.AE_COUNT_FILE,
            fileCount: type === 'plus' ? plus : minus
        });
    };
}

/**
 * удаление файла из списка (ответ типа "файл")
 *
 * @param {*} index
 */

export function removeFile(index) {
    return dispatch => {
        dispatch({
            type: types.AE_REMOVE_FILE,
            index: index
        });
    };
}
