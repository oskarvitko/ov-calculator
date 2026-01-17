import { createSignal, For } from 'solid-js'
import type { CalculatorProps, Section, SectionControl, Values } from './types'
import { renderFields } from './render'
import {
    getClassNamePrefixer,
    getControls,
    getNextValues,
    getPrefixed,
} from './utils'

export interface Props extends CalculatorProps {
    id: string
    data: object
    node: HTMLElement
}

function getInitialValueFromSection(
    section: Section,
    values: Values,
    data: object,
): string {
    if (typeof section.initialValue === 'function' && values) {
        return section.initialValue(values)
    }

    if (typeof section.initialValue === 'string') {
        return section.initialValue
    }

    const controls = getControls(section, values, data)

    return controls.length ? controls[0].value : ''
}

function Calculator(props: Props) {
    const { id, sections } = props

    const [values, setValues] = createSignal(
        sections.reduce((result: Values, section) => {
            result[section.key] = getInitialValueFromSection(
                section,
                result,
                props.data,
            )
            return result
        }, {}),
    )

    const handleRender = (values: Values) => {
        renderFields(id, values)
    }

    const getClassName = getClassNamePrefixer(props.classPrefix)

    const handleChange = (section: Section, control: SectionControl) => () => {
        const currentValues = values()

        const nextValues = getNextValues(
            currentValues,
            section,
            control.value,
            sections,
            props.data,
        )

        setValues(nextValues)
        handleRender(nextValues)
    }

    handleRender(values())

    return (
        <div class={getClassName('container')}>
            <For each={sections}>
                {(section) => (
                    <div class={getClassName('section')}>
                        <h5 class={getClassName('section-title')}>
                            {section.title}
                        </h5>
                        <div class={getClassName('section-row')}>
                            <For
                                each={getControls(
                                    section,
                                    values(),
                                    props.data,
                                )}
                            >
                                {(control) => {
                                    return (
                                        <div
                                            class={getClassName('section-col')}
                                        >
                                            <label
                                                class={getClassName(
                                                    'section-label',
                                                    control.disabled &&
                                                        'section-label-disabled',
                                                )}
                                            >
                                                <input
                                                    disabled={control.disabled}
                                                    type="radio"
                                                    name={getPrefixed(
                                                        props.dataPrefix,
                                                        id,
                                                        section.key,
                                                    )}
                                                    value={control.value}
                                                    checked={
                                                        values()[
                                                            section.key
                                                        ] === control.value
                                                    }
                                                    onChange={handleChange(
                                                        section,
                                                        control,
                                                    )}
                                                />
                                                <span>{control.label}</span>
                                            </label>
                                        </div>
                                    )
                                }}
                            </For>
                        </div>
                    </div>
                )}
            </For>
        </div>
    )
}

export default Calculator
