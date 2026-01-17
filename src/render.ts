import { CalculatorPropsRegistry } from './registry'
import type { AnimationType, Field, Values } from './types'
import { getPrefixedDataName } from './utils'

export function renderFields(id: string, values: Values) {
    const props = CalculatorPropsRegistry[id]
    const { fields, node: parent, data, dataPrefix } = props

    fields.forEach((field) => {
        const renderValue = field.render(values, data)

        if (field.selector === '@self') {
            renderField(id, parent, field, renderValue.toString())
        } else {
            const targetSelector = `[${getPrefixedDataName('field', dataPrefix)}="${field.selector}"]`
            const targets =
                parent.querySelectorAll<HTMLDivElement>(targetSelector)

            targets.forEach((target) => {
                renderField(id, target, field, renderValue.toString())
            })
        }
    })
}

function getAnimationDuration(type: AnimationType, duration?: number) {
    if (duration !== undefined) {
        return duration
    }

    if (type === 'number') {
        return 600
    }

    return 300
}

function renderField(
    id: string,
    target: HTMLElement,
    field: Field,
    value: string,
) {
    const {
        renderType = 'content',
        animation = 'number',
        attribute,
        animationDuration,
    } = field

    const duration = getAnimationDuration(animation, animationDuration)

    switch (renderType) {
        case 'attribute': {
            if (attribute) {
                target.setAttribute(attribute, value)
            }
            break
        }
        case 'content': {
            if (!animation) {
                render(target, value)
            } else if (animation === 'number' && !Number.isNaN(Number(value))) {
                animateNumber(id, target, Number(value), duration)
            } else {
                animate(target, value, animation, duration)
            }
            break
        }
    }
}

function animateNumber(
    id: string,
    target: HTMLElement,
    value: number,
    duration: number,
) {
    const props = CalculatorPropsRegistry[id]
    const idAttribute = getPrefixedDataName('animation-id', props.dataPrefix)
    const prevAnimationId = target.getAttribute(idAttribute)
    if (prevAnimationId) {
        cancelAnimationFrame(Number(prevAnimationId))
    }

    const startValue = Number(target.textContent) || 0
    const startTime = performance.now()

    function step(currentTime: number) {
        const elapsed = currentTime - startTime
        const progress = Math.min(elapsed / duration, 1)
        const currentValue = startValue + (value - startValue) * progress

        target.textContent = Math.round(currentValue).toString()

        if (progress < 1) {
            const animationId = requestAnimationFrame(step)
            target.setAttribute(idAttribute, animationId.toString())
        } else {
            target.textContent = value.toString()
            target.removeAttribute(idAttribute)
        }
    }

    const animationId = requestAnimationFrame(step)
    target.setAttribute(idAttribute, animationId.toString())
}

function animate(
    target: HTMLElement,
    value: string,
    animation: string,
    duration: number,
) {
    target.style.animationDuration = `${duration}ms`
    target.classList.add(animation)
    target.textContent = value
    setTimeout(() => {
        target.classList.remove(animation)
    }, duration)
}

function render(target: HTMLElement, value: string) {
    target.textContent = value
}
