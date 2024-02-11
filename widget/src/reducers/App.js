import Quiz from "./handlers/Quiz";
import _ from "lodash";
import { QS_SLIDE } from "../constants/question";
import { inIframe } from "../tools/functions";

const initialState = {
    dataLoaded: false, //Загруженн ли конфиг
    question: QS_SLIDE, //Текуйщи вопрос
    quizConfig: null, //Конфиг опроса
    quizSettings: null, // Настройки квиза
    answerHistory: [], //История переходов
    hovered: null, //ИД варианта над которым мышка
    quizId: "", //ИД опроса
    inIFrame: inIframe(), //В ифрейме ли запущен опрос
    revision_id: "", //ИД ревизии
    needSendProgress: false, //Надо ли отправить данные о процессе прохождения квиза
    progressData: null, //данные для отправки
    sessionId: "", //ИД сессии нужно для отправки статистики
    resultSended: false, //Отправленны ли результирующие данные
    sendStartStat: false, //Отмечает что необходимо отправить статистику о старте опроса
    disableLogo: false, //Надо ли показывать логотип
    refUrl: "", //урл на котором открыт опрос
    uploadPercent: null, // прогресс загрузки
    state: '', //состояние квиза
    waitShowEvent: false, //ожиданет событие показа
    willShow: false,  // для плавающих квизок начат ли опрос
    closeWaited: false, //режим ожидания закрытия диалога для типа build in dialog
    closedQuestion: null, //номер вопроса на котором закрылся диалог
    additionalParams: {}, //доп парметры из хештегов и других источников которые не переопределяют существующие
    discount: false, //расчитанное значение скидки
    discountSign: '%', //еденица измерения скидки
    disableResult: false, //скрывать ли результат в случае если ПРО пакет не куплен
    extendedResult: false, //показать результат, как расширенный
    roistatCookie: null,
    has_contact_free_package: false, // Имеется ли пакет PRO
    hasUnlimitedPackage: false // Имеется ли безлимитный пакет
};

export default (state = initialState, action) => {
    if (_.isUndefined(action)) return { ...state };
    return new Quiz(state, action);
};
