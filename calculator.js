// Ployfills for IE11
Number.isNaN =
    Number.isNaN ||
    function (value) {
        return typeof value === 'number' && isNaN(value)
    }

if (!Array.prototype.find) {
    Array.prototype.find = function (predicate) {
        if (this == null) {
            throw new TypeError(
                'Array.prototype.find called on null or undefined',
            )
        }
        if (typeof predicate !== 'function') {
            throw new TypeError('predicate must be a function')
        }
        var list = Object(this)
        var length = list.length >>> 0
        var thisArg = arguments[1]
        var value

        for (var i = 0; i < length; i++) {
            value = list[i]
            if (predicate.call(thisArg, value, i, list)) {
                return value
            }
        }
        return undefined
    }
}
// -----------
const fieldTypes = {
    DATA_ATTRIBUTE: 'data',
    CUSTOM: 'custom',
    DEFAULT: 'default',
}

const animatedNodeTypes = {
    PARENT: 'parent',
    SELF: 'self',
    CLOSEST: 'closest',
}

// For NodeJS compilation
export default class Calculator {
    static fieldTypes = fieldTypes
    static animatedNodeTypes = animatedNodeTypes
    savedValues = {}
    values = {}
    node = null

    constructor(options) {
        const { id, editableFields = [], data = null } = options
        this.options = {
            editableFields: [],
            prefix: 'card',
            data: null,
            stylePrefix: 'calculator',
            dataAttributePrefix: 'calc',
            ...options,
        }
        this.data = data

        this.fields = editableFields.map((field) => new Field(field))
    }

    init() {
        if (!this.data) return

        const { parentSelector, dataAttributePrefix, stylePrefix } =
            this.options

        const parent = document.querySelector(parentSelector)
        this.fields.forEach((field) =>
            field.getNode({
                prefix: dataAttributePrefix,
                parentNode: parent,
            }),
        )
        this.form = parent.querySelector(`.${stylePrefix}`)
        this.form.addEventListener('change', () =>
            this.changeHandler(this.form),
        )

        this.changeHandler(this.form)
    }

    getValues() {
        return this.values
    }

    changeHandler(form) {
        const checked = Array.prototype.filter.call(
            form.querySelectorAll('input'),
            (input) => input.checked,
        )

        const values = Array.prototype.reduce.call(
            checked,
            (result, input) => {
                const arr = input.name.split('-')

                return {
                    ...result,
                    [arr[arr.length - 1]]: input.value,
                }
            },
            {},
        )

        this.fields.map((field) => {
            try {
                const value = field.options.calculateFunction(values, this.data)
                if (value === null) return
                field.changeValue(value ?? '--')
            } catch (e) {}
        })

        this.values = values
    }

    saveValue(key, value) {
        this.savedValues[key] = value
    }

    getValue(key) {
        return this.savedValues[key]
    }

    getHTML() {
        if (!this.data) return ''
        const { stylePrefix, sectionsOptions } = this.options

        return `
            <form action="/" class="${stylePrefix}">
                ${sectionsOptions
                    .map((options) => this.getSectionHTML(options))
                    .join('')}
            </form>
        `
    }

    getSectionHTML(options) {
        const { stylePrefix, prefix, id, data } = this.options
        let {
            title = '',
            type,
            inputs,
            className = '',
            checked = true,
            inputType = 'radio',
        } = options

        if (typeof inputs === 'function') inputs = inputs(data)
        if (!inputs.length) return ''

        const defaultValue = inputs[0].value
        let checkedValue = this.getValues()[type] ?? defaultValue
        if (!inputs.find((input) => input.value === checkedValue)) {
            checkedValue = defaultValue
        }

        return `
        <div class="${stylePrefix}__section">
            ${
                title &&
                `<h4 class="${stylePrefix}__section-title">${title}:</h4>`
            }
            <div class="${stylePrefix}__section-row">
            ${inputs
                .map((input, i) => {
                    const checkedAttribute =
                        checkedValue === input.value ? 'checked' : ''

                    return `
                <div class="${stylePrefix}__section-col ${className}">
                        <input
                        ${checked ? checkedAttribute : ''}
                            name="${prefix}-${id}-${type}"
                            id="${prefix}-${id}-${type}-${i}"
                            type="${inputType}"
                            value="${input.value}"
                        />
                        <label
                            for="${prefix}-${id}-${type}-${i}"
                            >${input.label}</label
                        >
                    </div>
                        `
                })
                .join('')}
            </div>
        </div>
        `
    }

    renderInNode(node) {
        node.innerHTML = this.getHTML()
        this.node = node
    }

    refresh() {
        if (this.node) {
            this.renderInNode(this.node)
            this.init()
        }
    }
}

class Field {
    constructor(options) {
        const { selector } = options

        this.options = {
            animated: false,
            duration: 800,
            dataKey: selector,
            calculateFunction: () => null,
            selector,
            attribute: false,
            animation: ['animate__faster', 'animate__pulse'],
            animatedNode: animatedNodeTypes.PARENT,
            ...options,
        }
    }

    getNode(options) {
        const { prefix, parentNode, type = fieldTypes.DEFAULT } = options

        if (type === fieldTypes.CUSTOM) {
            this.node = parentNode.querySelector(this.options.selector)
        } else {
            this.node = parentNode.querySelector(
                `[data-${prefix}="${this.options.selector}"]`,
            )
        }

        return this.node
    }

    changeValue(value) {
        if (!this.node) return

        this.animateBlock(value)

        if (this.options.attribute) {
            const attributeName = this.node.dataset.calcAttribute
            this.node.setAttribute(attributeName, value)
        } else {
            if (Number.isNaN(Number(value)))
                return (this.node.innerHTML = value)

            this.animateNumber(Number(value))
        }

        this.prevValue = value
    }

    animateBlock(value) {
        if (value === this.prevValue) return

        const { animated, animation, animatedNode, animatedNodeSelector } =
            this.options

        let node
        switch (animatedNode) {
            case animatedNodeTypes.SELF:
                node = this.node
                break
            case animatedNodeTypes.PARENT:
                node = this.node.parentNode
                break
            case animatedNodeTypes.CLOSEST:
                node = this.node.closest(animatedNodeSelector)
                break
        }

        if (animated) {
            const animateClass = ['animate__animated', ...animation]
            const removeClasses = () => node.classList.remove(...animateClass)

            node.classList.add(...animateClass)
            node.addEventListener('webkitAnimationEnd', removeClasses)
            node.addEventListener('mozAnimationEnd', removeClasses)
            node.addEventListener('MSAnimationEnd', removeClasses)
            node.addEventListener('oanimationend', removeClasses)
            node.addEventListener('animationend', removeClasses)
        }
    }

    animateNumber(to) {
        const { duration = 800, dots = 0 } = this.options
        const node = this.node
        window.cancelAnimationFrame(this.animationId)

        let from = Number(node.textContent)
        from = Number.isNaN(from) ? 0 : from

        let diffrence = to - from
        const positiveDirection = diffrence > 0

        const endDots = getCompletedDots(to)

        let start = null
        const step = (timestamp) => {
            if (start === null) start = timestamp
            let progress = timestamp - start
            const value = getValue(progress)
            node.textContent = value.toFixed(dots)

            if (progress < duration) {
                this.animationId = window.requestAnimationFrame(step)
            } else {
                node.textContent = to.toFixed(endDots)
                window.cancelAnimationFrame(this.animationId)
            }
        }

        function getValue(progress) {
            const value = from + (progress * diffrence) / duration

            if (positiveDirection) {
                if (value > to) return to
            } else {
                if (value < to) return to
            }

            return value
        }

        function getCompletedDots(to) {
            const strNumber = String(to)
            if (strNumber.split('').indexOf('.') !== -1)
                return strNumber.length - 1 > dots ? dots : strNumber.length - 1

            return 0
        }

        this.animationId = window.requestAnimationFrame(step)
    }
}
