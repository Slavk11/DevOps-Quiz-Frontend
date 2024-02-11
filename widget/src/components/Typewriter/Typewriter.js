import React from 'react'
import ReactHtmlParser from "react-html-parser";

class Typewriter extends React.Component {
  intervalId = null
  timeoutId = null
  text = ''

  componentDidMount() {
    const { typewriterForTitle } = this.props

    if (typewriterForTitle) {
      this.startEffectTypewriter()
    }
  }

  componentWillUnmount() {
    clearTimeout(this.timeoutId)
    clearTimeout(this.intervalId)
  }

  startEffectTypewriter = () => {
    const { children, title } = this.props
    const { ref } = children
    const parseTitle = ReactHtmlParser(title)[0]

    if (!ref || !ref.current) {
        setTimeout(getTitleWithEffectTypewriter, 100)
        return
    }

    this.typewriter(ref.current, parseTitle, 0)
}

  typewriter = (element, str, i) => {
    const cursor = '<span class="cursor-typewriter">|</span>'
    this.text = str.slice(0, ++i)

    element.innerHTML = this.text + (this.text.length === str.length ? cursor : '|')

    if (this.text === str) {
      this.intervalId = setTimeout(() => this.startEffectTypewriter(), 1500)
      return
    }

    this.timeoutId = setTimeout(() => this.typewriter(element, str, i), 100)
  }

  render() {
    const { children } = this.props

    return children
  }
}

export default Typewriter