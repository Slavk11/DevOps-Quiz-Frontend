const importQuizAction = state => dispatch => dispatch({
  type: 'IMPORT_QUIZ',
  payload: state,
})

export {
  importQuizAction,
}
