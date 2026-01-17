import OVCalculator from '.'

const data = {
    4: {
        6: 10,
        8: 20,
    },
    6: {
        4: 15,
        8: 115,
    },
    8: {
        1: 5,
        2: 10,
        3: 15,
    },
}

const image: Record<string, string> = {
    '4': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuVzPBZc4zkPpJBlm1olTjACRmqdJqe4qnhA&s',
    '6': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShfrLRLJDTroCqhzzPtqh-4kjWA5L1JmBKbg&s',
    '8': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9AX9CwIUgaoF1saxZnGw9CM62tTLvdXEguA&s',
}

const nodes = document.querySelectorAll<HTMLElement>('[data-ovcalc="card"]')
const calculator = new OVCalculator({
    fields: [
        {
            selector: 'selector',
            render: (values, data) => {
                return data[values.section_1][values.section_2]
            },
        },
        {
            selector: 'attr',
            attribute: 'src',
            renderType: 'attribute',
            render: (values) => image[values.section_1],
        },
    ],
    sections: [
        {
            key: 'section_1',
            title: 'Section 1',
            controls: (_, data) =>
                Object.keys(data).map((value) => ({ value, label: value })),
        },
        {
            key: 'section_2',
            title: 'Section 2',
            depends: ['section_1'],
            dependsType: 'exists',
            controls: (values, data) =>
                Object.keys(data[values.section_1]).map((value) => ({
                    value,
                    label: value,
                    disabled: true,
                })),
        },
    ],
})

nodes.forEach((node) => calculator.process(node, data))
