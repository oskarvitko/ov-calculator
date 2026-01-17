/* @refresh reload */
import { render } from 'solid-js/web'
import Calculator, { type Props } from './Calculator.tsx'
import { CalculatorPropsScheme, type CalculatorProps } from './types.ts'
import { getPrefixedDataName } from './utils.ts'
import { createUniqueId } from 'solid-js'
import { CalculatorPropsRegistry } from './registry.tsx'

class OVCalculator {
    props: CalculatorProps
    constructor(props: CalculatorProps) {
        const result = CalculatorPropsScheme.safeParse(props)
        if (!result.success) {
            throw new Error(
                `[OVCalculator] Props validation errors:\n${result.error.message}`,
            )
        }

        this.props = result.data
    }

    process(node: HTMLElement, data: object) {
        if (!(node instanceof HTMLElement)) {
            throw new Error(`[OVCalculator] Invalid node`)
        }

        const placeNode = node.querySelector(
            `[${getPrefixedDataName('place', this.props.dataPrefix)}]`,
        )

        if (!placeNode) {
            throw new Error(`[OVCalculator] Cannot find place node`)
        }

        const id = createUniqueId()

        const props: Props = {
            id,
            node,
            data,
            ...this.props,
        }

        CalculatorPropsRegistry[id] = props

        render(() => <Calculator {...props} />, placeNode)
    }
}

export default OVCalculator
