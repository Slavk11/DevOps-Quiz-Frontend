import { BUILDINDIALOG, EMBEDDED, FLOAT, MESSAGE_PREFIX, S_PUBLISHED, FLOAT_BUTTON } from "./constants/loader";
import { QF_PLACEMENT_TYPE, RCP_URL } from "./constants/question";
import { Base64 } from "js-base64";
import { getToken } from "./actions/QuizActions";
import $ from "jquery";
import qs from "query-string";
import "./css/modal.css";
import "./css/loader.css";

const enquiz_ioLoader = ({
    quiz_hash,
    template_id,
    type,
    button,
    contaner,
    width,
    height,
    contacts,
    show_on_load,
    delay,
    async,
    force_show,
    hash,
    roistat_cookie,
    button_location
}) => {
    var config = null;
    var result = null;
    var iFrame = null;
    var start = false;
    var isAsync = typeof async === "undefined" ? true : async;
    //проверка на богомерские яблокофоны
    // var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    var iOS = false;
    var setTimeoutId = null;
    var embeddedTypes = [EMBEDDED, BUILDINDIALOG];

    /**
     * Инициализация загрузчика
     */
    function init() {
        if (!isAsync && button) {
            initFloatWithOutQuery();
        } else {
            query().done(function(response) {
                result = response;
                if (typeof force_show !== "undefined" && force_show === true) {
                    result["state"] = S_PUBLISHED;
                }

                if (result["state"] !== S_PUBLISHED) return false;
                result["ref"] = location.href;
                if (contacts) {
                    result["contacts"] = contacts;
                }
                if (roistat_cookie) {
                    result["roistat_cookie"] = roistat_cookie;
                }
                config = JSON.parse(response.json_data);

                initHashTagParams();
                createAndAddFavicon(config);

                if (typeof type !== "undefined" && [EMBEDDED, FLOAT, BUILDINDIALOG, FLOAT_BUTTON].indexOf(type) > -1) {
                    config[QF_PLACEMENT_TYPE] = type;
                    config.button_location = button_location;
                    response.json_data = JSON.stringify(config);
                }

                if (show_on_load) {
                    setTimeoutId = setTimeout(() => getMethodBuildWidgetByType()(response), delay * 1000);
                } else {
                    getMethodBuildWidgetByType()(response);
                }

                if (!embeddedTypes.includes(config[QF_PLACEMENT_TYPE]) && !button) {
                    console.info("Quiz - " + quiz_hash + " настроен как плавающий, а параметр кнопки не задан.");
                }

                initWatcher();
                initWatcherOnPopstate();

                // $(".enquiz_modal-content").css("height", `${height}px`);
                // const mainFrame = document.getElementsByTagName("iframe")[0];

                /*mainFrame.onload = () => {
                    const frameDocument = iFrame.contentWindow.document;

                    if (config.fb_metrika) {
                        const script = frameDocument.createElement("script");
                        const noscript = frameDocument.createElement("noscript");
                        script.innerHTML = `!function(f,b,e,v,n,t,s)
                            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                            n.queue=[];t=b.createElement(e);t.async=!0;
                            t.src=v;s=b.getElementsByTagName(e)[0];
                            s.parentNode.insertBefore(t,s)}(window, document,'script',
                            'https://connect.facebook.net/en_US/fbevents.js');
                            fbq('init', '${config.fb_metrika}');
                            fbq('track', 'PageView');`;
                        noscript.innerHTML = `<img height="1" width="1" style="display:none"
                        src="https://www.facebook.com/tr?id=${config.fb_metrika}&ev=PageView&noscript=1"/>`;
                        frameDocument.head.appendChild(script);
                        frameDocument.head.appendChild(noscript);
                    }
                    if (config.google_metrika) {
                        const script = frameDocument.createElement("script");
                        script.innerHTML = `(function(i,s,o,g,r,a,m){i['GoogleAnalyticsObject']=r;i[r]=i[r]||function(){
                            (i[r].q=i[r].q||[]).push(arguments)},i[r].l=1*new Date();a=s.createElement(o),
                            m=s.getElementsByTagName(o)[0];a.async=1;a.src=g;m.parentNode.insertBefore(a,m)
                            })(window,document,'script','https://www.google-analytics.com/analytics.js','ga');
                            ga('create', '${config.google_metrika}', 'auto');
                            ga('send', 'pageview');`;
                        frameDocument.head.appendChild(script);
                    }
                }*/
            });
        }
    }

    /**
     * Запрос на конфиг опроса
     */
    function query() {
        return $.ajax({
            url: RCP_URL,
            method: "POST",
            data: {
                service: "go.micro.srv.quiz",
                method: quiz_hash ? "Quiz.GetQuiz" : "Quiz.GetQuizTemplate",
                request: JSON.stringify({ [quiz_hash ? "hash" : "id"]: quiz_hash || template_id })
            },
            headers: {
                Authorization: getToken()
            }
        });
    }

    /**
     * Инциализация плавающиго виджета с кнопкой без запроса
     */
    function initFloatWithOutQuery() {
        let frame = createIFrame(quiz_hash || template_id);
        frame.setAttribute("width", "100%");
        // frame.setAttribute("height", "100vh");
        buildModalTpl(quiz_hash || template_id);
        const content = $("#__enquiz_iframe_" + (quiz_hash || template_id));
        if (button) {
            const btn = $(document.getElementById(button));
            btn.show();
            btn.on("click", () => {
                if (!start) {
                    sendStartQuery(content, frame);
                } else {
                    if (!iOS) {
                        content.show();
                    } else {
                        openNewTab(frame.getAttribute("src"));
                    }
                }
            });
        }

        //Обрабатывает настройку для хештег навигации
        if (hash) {
            $(window).on("popstate", function() {
                if (window.location.hash.indexOf(hash) > -1) {
                    if (!start) {
                        sendStartQuery(content, frame);
                    } else {
                        if (!iOS) {
                            content.show();
                        } else {
                            openNewTab(frame.getAttribute("src"));
                        }
                    }
                }
            });

            //проверяет не открытали ссылка нашим хештегом
            if (window.location.hash.indexOf(hash) > -1) {
                if (!start) {
                    sendStartQuery(content, frame);
                } else {
                    if (!iOS) {
                        content.show();
                    } else {
                        openNewTab(frame.getAttribute("src"));
                    }
                }
            }
        }

        $(".enquiz_close", content).on("click", function() {
            content.hide();
            clearHash();
        });
        $(".enquiz_close", content).on("tap", function() {
            content.hide();
            clearHash();
        });
        $("body").on("keyup", function(e) {
            if (e.keyCode === 27 && content.is(":visible")) {
                content.hide();
                clearHash();
            }
        });
    }

    /**
     * Открывает новый таб в браузере
     * @param url
     */
    function openNewTab(url) {
        const win = window.open(url, "_blank");
        if (win) {
            win.focus();
        } else {
            alert("Please allow popups for this website");
        }
    }

    function sendStartQuery(content, frame) {
        query().done(function(response) {
            result = response;

            if (typeof force_show !== "undefined" && force_show === true) {
                result["state"] = S_PUBLISHED;
            }

            if (result["state"] !== S_PUBLISHED) return false;
            result["ref"] = location.href;
            if (contacts) {
                result["contacts"] = contacts;
            }
            if (roistat_cookie) {
                result["roistat_cookie"] = roistat_cookie;
            }
            config = JSON.parse(response.json_data);
            initWatcher();
            initHashTagParams();

            iFrame = $(" > .enquiz_modal-content", content).append(frame);
            iFrame = iFrame.find("iframe").get(0);
            content.show();
            if (!start) {
                start = true;
                setTimeout(function() {
                    sendMessage({ f: "sendFloatStat" });
                }, 100);
            }
        });
    }

    /**
     * Встраивает квиз на страницу стартовая функция
     * @returns {boolean}
     */
    function buildEmbeddedWidget() {
        if (setTimeoutId) {
            clearTimeout(setTimeoutId);
            setTimeoutId = null
        }

        if (!contaner) {
            contaner = buildContainer();
            if (!contaner) {
                console.error(`${MESSAGE_PREFIX}Не найден контейнер для размещения виджета`);
                return false;
            }
        }

        if (config[QF_PLACEMENT_TYPE] === BUILDINDIALOG) {
            buildModalTpl(quiz_hash || template_id, contaner);
            var wrapper = $(contaner);
            var overlay = $(".enquiz-overlay", contaner)[0]
            wrapper.addClass("enquiz_buildindialog");
            wrapper.addClass("enquiz_container_" + (quiz_hash || template_id));

            contaner = $("#__enquiz_iframe_" + (quiz_hash || template_id) + " .enquiz_modal-content", contaner)[0];

            $(".enquiz_close", contaner).on("click", function() {
                wrapper.addClass("enquiz_buildindialog");
                sendMessage({ f: "popupBuildInClose" });
            });
            $(".enquiz_close", contaner).on("tap", function() {
                wrapper.addClass("enquiz_buildindialog");
                sendMessage({ f: "popupBuildInClose", id: quiz_hash || template_id });
            });
            $(overlay).on("click", function() {
                wrapper.addClass("enquiz_buildindialog");
                sendMessage({ f: "popupBuildInClose" });
            });
            $(overlay).on("tap", function() {
                wrapper.addClass("enquiz_buildindialog");
                sendMessage({ f: "popupBuildInClose", id: quiz_hash || template_id });
            });
            $("body").on("keyup", function(e) {
                if (e.keyCode === 27 && content.is(":visible")) {
                    wrapper.addClass("enquiz_buildindialog");
                    sendMessage({ f: "popupBuildInClose", id: quiz_hash || template_id });
                }
            });
        }

        const frame = createIFrame(quiz_hash || template_id);
        iFrame = contaner.appendChild(frame);
    }

    /**
     * Создает плавающий квиз
     */
    function buildFloatWidget(config) {
        const windowSize = getWindowSize();
        let frame = createIFrame(quiz_hash || template_id);
        frame.setAttribute("width", "100%");
        // frame.setAttribute("height", "100vh");
        buildModalTpl(quiz_hash || template_id);
        const content = $("#__enquiz_iframe_" + (quiz_hash || template_id));

        iFrame = $(" > .enquiz_modal-content", content).append(frame);
        iFrame = iFrame.find("iframe").get(0);

        if (setTimeoutId) {
            clearTimeout(setTimeoutId);
            setTimeoutId = null
        }

        if (type === FLOAT_BUTTON) {
            const getStylesButton = position => {
                const styles = {
                    backgroundColor: `${data.elements_color}`,
                    color: `${data.text_color}`,
                    border: "none",
                    borderRadius: "5px",
                    padding: "4px 12px",
                    cursor: "pointer",
                    position: "fixed",
                    display: "none",
                    margin: "20px",
                    zIndex: "9999"
                };
                if (!position || position === "right-bottom") {
                    return Object.assign(styles, { bottom: 0, right: 0 });
                } else if (position === "right-top") {
                    return Object.assign(styles, { top: 0, right: 0 });
                } else if (position === "left-top") {
                    return Object.assign(styles, { left: 0, top: 0 });
                } else if (position === "left-bottom") {
                    return Object.assign(styles, { left: 0, bottom: 0 });
                }
            };

            const data = JSON.parse(config.json_data);
            var floatButton = $(`<button type="button">${config.title}</button>`);
            $("body").append(floatButton);
            floatButton.css(getStylesButton(button_location));
            floatButton.show();
            floatButton.on("click", () => {
                if (!iOS) {
                    content.show();
                } else {
                    openNewTab(iFrame.getAttribute("src"));
                }

                if (!start) {
                    start = true;
                    sendMessage({ f: "sendFloatStat" });
                }
            });
        }
        if (button) {
            const btn = $(document.getElementById(button));

            btn.show();
            btn.on("click", () => {
                if (!iOS) {
                    content.show();
                } else {
                    openNewTab(iFrame.getAttribute("src"));
                }

                if (!start) {
                    start = true;
                    sendMessage({ f: "sendFloatStat" });
                }
            });
        }

        if (show_on_load) {
            content.show();
            if (!start) {
                start = true;
                sendMessage({ f: "sendFloatStat" });
            }
        }

        //Обрабатывает настройку для хештег навигации
        if (hash) {
            $(window).on("popstate", function() {
                if (window.location.hash.indexOf(hash) > -1) {
                    content.show();
                    if (!start) {
                        start = true;
                        sendMessage({ f: "sendFloatStat" });
                    }
                }
            });

            //проверяет не открытали ссылка нашим хештегом
            if (window.location.hash.indexOf(hash) > -1) {
                content.show();
                if (!start) {
                    start = true;
                    sendMessage({ f: "sendFloatStat" });
                }
            }
        }

        $(".enquiz_close", content).on("click", function() {
            content.hide();
            clearHash();
        });
        $(".enquiz_close", content).on("tap", function() {
            content.hide();
            clearHash();
        });
        $(".enquiz-overlay", content).on("click", function() {
            content.hide();
            clearHash();
        });
        $(".enquiz-overlay", content).on("tap", function() {
            content.hide();
            clearHash();
        });
        $("body").on("keyup", function(e) {
            if (e.keyCode === 27 && content.is(":visible")) {
                content.hide();
                clearHash();
            }
        });
    }

    /**
     * Получает видимые размеры окна
     * @returns {{width: number, height: number}}
     */
    function getWindowSize() {
        let myWidth = 0,
            myHeight = 0;
        if (typeof window.innerWidth === "number") {
            //Non-IE
            myWidth = window.innerWidth;
            myHeight = window.innerHeight;
        } else if (
            document.documentElement &&
            (document.documentElement.clientWidth || document.documentElement.clientHeight)
        ) {
            //IE 6+ in 'standards compliant mode'
            myWidth = document.documentElement.clientWidth;
            myHeight = document.documentElement.clientHeight;
        } else if (document.body && (document.body.clientWidth || document.body.clientHeight)) {
            //IE 4 compatible
            myWidth = document.body.clientWidth;
            myHeight = document.body.clientHeight;
        }

        return {
            width: myWidth,
            height: myHeight
        };
    }

    /**
     * Создает заготовку для модального окна
     */
    function buildModalTpl(id, container) {
        var tpl = [
            '<div id="__enquiz_iframe_' + id + '" class="enquiz_modal">',
            `<div class="enquiz_modal-content"><div class="enquiz_close">
                <img src="https://show.enquiz.io/js/cancel.svg">
            </div></div>`,
            '<div class="enquiz-overlay"></div>',
            "</div>",
            "</div>"
        ].join("");
        $(container || "body").append(tpl);
    }

    /**
     * Создает объект контейнер
     * @param hash
     * @param width
     * @param height
     * @returns {HTMLIFrameElement}
     */
    function createIFrame(hash, width, height) {
        const frame = document.createElement("iframe");
        const ref = location.href;
        frame.setAttribute(
            "src",
            INDEXURL + `/index.html#id=${hash}&ref=${Base64.encode(ref)}&t=${Math.round(Math.random() * 1000000)}`
        );
        frame.setAttribute("frameborder", "no");
        frame.setAttribute("width", width || "100%");
        frame.setAttribute("height", height || "100%");
        frame.onload = () => {
            if (config.google_metrika) {
                sendMessage({ type: "ADD_GOOGLE_METRIKA", data: config });
            }
        }

        return frame;
    }

    /**
     * Создает див для ифрейма
     * @param width
     * @param height
     * @param hide
     * @returns {HTMLDivElement}
     */
    function createEmbeddedDiv(width, height, hide) {
        const el = document.createElement("div");
        el.style.width = width || "100%";
        el.style.height = height || "100vh";
        // el.style.overflowY = "scroll";
        el.style.WebkitOverflowScrolling = "touch";
        if (hide) {
            el.style.display = "none";
        }
        if (hash) {
            el.id = hash;
        }
        return el;
    }

    /**
     * Создает контейнер после тега script данного файла если это возможно
     */
    function buildContainer() {
        const tag = findScriptTag(quiz_hash || template_id);
        if (tag instanceof Node) {
            const div = createEmbeddedDiv(width, height);
            tag.parentNode.insertBefore(div, tag);
            return div;
        } else {
            return false;
        }
    }

    /**
     * Создаем и добавляем Favicon, если он приходит в config
     */
    function createAndAddFavicon(config) {
        if (!config || !config.favicon_url) {
            return
        }

        const link = document.createElement('link')
        const extArray = config.favicon_url.split('.')
        const extLength = extArray.length
        const ext = extArray[extLength - 1]

        link.rel = ext === 'ico' ? 'shortcut icon' : 'icon'
        link.type = ext === 'ico' ? 'image/x-icon' : 'image/png'
        link.href = config.favicon_url

        document.head.appendChild(link)
    }

    /**
     * Добавляем лоадер
     */
    function addMainLoader() {
        if (document.body && document.body.appendChild) {
            const loader = document.createElement('div')
            loader.className = 'lds-ring'
            loader.innerHTML = `<div></div><div></div><div></div><div></div>`
            document.body.appendChild(loader)
        }
    }

    /**
     * Удаляем лоадер
     */
    function removeMainLoader() {
        const loader = document.querySelector('.lds-ring')
        loader.remove()
    }

    /**
     * Ищет тег script из которого запущен скрипт интеграции
     * @param hash
     * @returns {*}
     */
    function findScriptTag(hash) {
        if (!hash) return false;
        const scripts = document.getElementsByTagName("script");
        for (let i = 0, cnt = scripts.length; i < cnt; i++) {
            if (hash) {
                let content = scripts[i].innerHTML;
                if (content.indexOf(hash) > -1) {
                    return scripts[i];
                }
            }
        }
        return false;
    }

    function transformToModal() {
        // $(contaner).css('height', '100vh');
        $(contaner)
            .closest(".enquiz_container_" + (quiz_hash || template_id))
            .removeClass("enquiz_buildindialog");
        $("#__enquiz_iframe_" + (quiz_hash || template_id)).show();
    }

    function initHashTagParams() {
        let hash = window.location.hash;

        if (config) {
            config["hashTagParams"] = {};
            if (hash.length > 1) {
                hash = hash.slice(1);
                hash = qs.parse(hash);
                const keys = Object.keys(hash);
                if (keys.length) {
                    for (let i = 0, cnt = keys.length; i < cnt; i++) {
                        if (keys[i].indexOf("quiz-") === 0) {
                            config["hashTagParams"][keys[i].slice(5)] = hash[keys[i]];
                        }
                    }
                }
            }
        }
    }

    /**
     * Отправляет сообщение в iFrame
     * @param msg
     */
    function sendMessage(msg, isModal) {
        iFrame.contentWindow.postMessage(msg, "*");
    }

    /**
     * слуаштель сообщений из ифрейма
     */
    function initWatcher() {
        $(window).on("message", function(e) {
            var event = e.originalEvent;
            try {             
                var msg = JSON.parse(event.data);
                switch (msg["f"]) {
                    case "getResponse":
                        sendMessage({ f: "configData", data: result });
                        removeMainLoader();
                        break;
                    case "redirect":
                        window.location.replace(msg["url"]);
                        removeMainLoader();
                        break;
                    case "coverStartQuiz":
                        if (msg["id"] && msg["id"] === (quiz_hash || template_id)) {
                            transformToModal();
                        }
                        removeMainLoader();
                        break;
                }
            } catch (e) {}
        });
    }

    // Как только в урле появляется хеш и у нас show_on_load === true и есть отложенный старт запуска виджета,
    // то мы получаем метод создание виджета и сразу запускаем его и в нем отменяем отложенную загрузку.
    function initWatcherOnPopstate() {
        $(window).on("popstate", function(e) {
            if (window.location.hash.indexOf(hash) > -1) {
                if (show_on_load && setTimeoutId) {
                    const methodBuildWidget = getMethodBuildWidgetByType();
                    methodBuildWidget(result);
                }
            }
        });
    }

    function getMethodBuildWidgetByType() {
        const type = config[QF_PLACEMENT_TYPE]
        return embeddedTypes.includes(type) ? buildEmbeddedWidget : buildFloatWidget
    } 

    function clearHash() {
        history.pushState("", document.title, window.location.pathname);
    }

    if (type === EMBEDDED) {
        addMainLoader();
    }

    init();
};

//Типы интергации квиза
enquiz_ioLoader.__proto__["EMBEDDED"] = EMBEDDED; //Встроенный
enquiz_ioLoader.__proto__["FLOAT"] = FLOAT; //Плавающий
enquiz_ioLoader.__proto__["FLOAT_BUTTON"] = FLOAT_BUTTON; //Плавающая кнопка
enquiz_ioLoader.__proto__["BUILDINDIALOG"] = BUILDINDIALOG; //всплывающий из втроенного

window["enquiz_ioLoader"] = enquiz_ioLoader;
