import { z } from 'zod/mini'

export const AnimationTypeScheme = z.union([
    z.literal(false),
    z.literal('number'),
    z.string(),
])

export const RenderTypeScheme = z.enum(['content', 'attribute'])

export const ValuesScheme = z.record(z.string(), z.string())

export const RenderFunctionScheme = z.function({
    input: [ValuesScheme, z.optional(z.any())],
    output: z.union([z.string(), z.number()]),
})

export const FieldScheme = z.object({
    selector: z.string(),
    animation: z.optional(AnimationTypeScheme),
    render: RenderFunctionScheme,
    renderType: z.optional(RenderTypeScheme),
    attribute: z.optional(z.string()),
    animationDuration: z.optional(z.number()),
})

export const SectionControlScheme = z.object({
    label: z.string(),
    value: z.string(),
    disabled: z.optional(z.boolean()),
})

export const SectionScheme = z.object({
    key: z.string(),
    title: z.string(),
    controls: z.union([
        z.array(SectionControlScheme),
        z.function({
            input: [ValuesScheme, z.any()],
            output: z.array(SectionControlScheme),
        }),
    ]),
    initialValue: z.optional(
        z.union([
            z.string(),
            z.function({ input: [ValuesScheme], output: z.string() }),
        ]),
    ),
    depends: z.optional(z.array(z.string())),
    dependsType: z.optional(z.union([z.literal('first'), z.literal('exists')])),
})

export const CalculatorPropsScheme = z.object({
    fields: z.array(FieldScheme).check(z.minLength(1)),
    sections: z.array(SectionScheme).check(z.minLength(1)),
    classPrefix: z.optional(z.string()),
    dataPrefix: z.optional(z.string()),
})

export type AnimationType = z.infer<typeof AnimationTypeScheme>
export type RenderType = z.infer<typeof RenderTypeScheme>
export type Values = z.infer<typeof ValuesScheme>
export type Field = z.infer<typeof FieldScheme>
export type SectionControl = z.infer<typeof SectionControlScheme>
export type Section = z.infer<typeof SectionScheme>
export type CalculatorProps = z.infer<typeof CalculatorPropsScheme>
