import type { Section, SectionControl, Values } from './types'

const DEFAULT_PREFIX = 'ovcalc'

export function getPrefixed(prefix: string | undefined, ...values: string[]) {
    return [prefix ?? DEFAULT_PREFIX, ...values].join('-')
}

export function getClassNamePrefixer(prefix?: string) {
    return function (
        ...classNames: Array<string | undefined | null | boolean>
    ) {
        return classNames
            .filter((value) => value && typeof value === 'string')
            .map((className) => getPrefixed(prefix, className as string))
            .join(' ')
    }
}

export function getPrefixedDataName(name: string, prefix?: string) {
    return `data-${getPrefixed(prefix, name)}`
}

export function getControls(section: Section, values: Values, data: object) {
    if (typeof section.controls === 'function') {
        return section.controls(values, data)
    }

    return section.controls
}

function getSectionValue(
    currentValue: string,
    section: Section,
    controls: SectionControl[],
) {
    if (section.dependsType === 'exists') {
        if (controls.some((control) => control.value === currentValue)) {
            return currentValue
        }
    }

    return controls[0]?.value ?? ''
}

export function getNextValues(
    values: Values,
    section: Section,
    value: string,
    sections: Section[],
    data: object,
): Values {
    let nextValues = { ...values, [section.key]: value }

    for (const otherSection of sections) {
        if (otherSection.key !== section.key) {
            if (otherSection.depends?.includes(section.key)) {
                const nextSectionValue = getSectionValue(
                    nextValues[otherSection.key],
                    otherSection,
                    getControls(otherSection, nextValues, data),
                )

                nextValues = getNextValues(
                    nextValues,
                    otherSection,
                    nextSectionValue,
                    sections,
                    data,
                )
            }
        }
    }

    return nextValues
}
