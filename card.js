import Calculator from '../vendor/calculator'

const cards = document.querySelectorAll('[data-calc-parent="card"]')
const pages = document.querySelectorAll('[data-calc-parent="page"]')

function handleCard(card, idx) {
    const id = card.getAttribute('data-calc-id')
    if (!id) return

    const placeNode = card.querySelector(`[data-calc-place="${id}"]`)

    if (!placeNode) return
    if (!CALC_DATA) return
    if (!CALC_DATA[id]) return

    const data = CALC_DATA[id]

    const uniqId = id + '-' + idx

    card.setAttribute('data-calc-id', uniqId)

    const calculator = new Calculator({
        id: uniqId,
        parentSelector: `[data-calc-id="${uniqId}"]`,
        data,
        editableFields: [
            {
                selector: 'price',
                calculateFunction: (values, item) => {
                    const value = item[values.length][values.step]

                    calculator.saveValue('price', value)

                    const prevValues = calculator.getValues()
                    if (prevValues.length !== values.length) {
                        setTimeout(() => {
                            calculator.refresh()
                        })
                    }

                    return value
                },
            },
            {
                selector: 'old-price',
                calculateFunction: () => {
                    const price = calculator.getValue('price')

                    return price / 0.8
                },
            },
            {
                selector: 'length',
                calculateFunction: (values, item) => {
                    const lengths = Object.keys(item).map((length) => {
                        if (length === values.length) {
                            return `<b>${length} m</b>`
                        }

                        return length + ' m'
                    })

                    return lengths.join(', ')
                },
            },
            {
                selector: 'step',
                calculateFunction: (values, item) => {
                    const steps = Object.keys(item[values.length])

                    return steps
                        .map((step) => {
                            if (step === values.step) {
                                return `<b>${step} m</b>`
                            }

                            return step + ' m'
                        })
                        .join(', ')
                },
            },
        ],
        sectionsOptions: [
            {
                title: 'Długość',
                type: 'length',
                inputs: (item) =>
                    Object.keys(item).map((value) => ({
                        label: value + ' m.',
                        value,
                    })),
            },
            {
                title: 'Szerokość',
                type: 'step',
                inputs: (item) => {
                    const initialKey = Object.keys(item)[0]
                    const lengthKey =
                        calculator.getValues()?.length ?? initialKey

                    return Object.keys(item[lengthKey]).map((value) => ({
                        label: value + ' m.',
                        value,
                    }))
                },
            },
        ],
    })

    calculator.renderInNode(placeNode)
    calculator.init()
}

cards.forEach(handleCard)
pages.forEach(handleCard)
