/**
 * Базовый класс обработчкиов
 * Created by bender on 25.04.17.
 */
export default class Handler {
    constructor(state = {}, action = { type: "default" }) {
        if (typeof this[action.type] === "function") {
            return this[action.type](state, action);
        } else {
            return this.default(state, action);
        }
    }

    default(state) {
        return {
            ...state
        };
    }
}
