import en from "./en";
import ua from "./ua";
import kz from "./kz";
import lt from "./lt";
import pl from "./pl";
import be from "./be";
import es from "./es";

const locale = str => {
    const langs = {
        en: en,
        ua: ua,
        kz: kz,
        lt: lt,
        pl: pl,
        be: be,
        es: es
    };

    const currentLang = window['__currentLang__'] || "ru";

    return langs[currentLang] ? langs[currentLang][str] || str : str;
};

export default locale
