const container = document.getElementById("elements");
const elements = {
    "configuration-row": container.getElementsByClassName("configuration-row")[0],
    "configuration-address": container.getElementsByClassName("configuration-address")[0]
};

const configuration = [
    {
        element: "configuration-row",
        classes: [
            "configurations"
        ]
    },
    {
        element: "configuration-address",
        classes: [
            "configuration-inaddress",
            "configuration-outaddress"
        ]
    }
];

function PlaceElement(parentElement, element, append = false){
    elements[element].classList.add("element-placer.js_PlaceElement_elementmarker");
    let childElement = document.createElement('template');
    childElement.innerHTML = elements[element].outerHTML;
    if (append){
        parentElement.appendChild(childElement.content.firstChild);
    }
    else{
        parentElement.replaceChildren(childElement.content.firstChild);
    }

    var uniqueElement = parentElement.querySelector("[unique]");
    if (uniqueElement){
        let uniqueValue = crypto.randomUUID();
        uniqueElement.attributes["unique"].value.split(',').forEach(uniqueAttribute => {
            uniqueElement[uniqueAttribute] = uniqueValue;
        });
        uniqueElement.attributes.removeNamedItem("unique");
    }

    while (true){
        var replaceElement = parentElement.querySelector("[elementtype]");
        if (!replaceElement){
            break;
        }
        var elementtype;
        var newAttributes = "";
        Array.from(replaceElement.attributes).forEach(currAttribute => {
            if (currAttribute.name == "elementtype"){
                elementtype = currAttribute.value;
            }
            else{
                newAttributes += ` ${currAttribute.name}="${currAttribute.value}"`;
            }
        });
        const template = document.createElement('template');
        template.innerHTML = `<${elementtype}${newAttributes}>${replaceElement.innerHTML}</${elementtype}>`;
        for (let i = 1; i < template.content.children.length; i) {
            template.content.firstChild.appendChild(template.content.children[i]);
        }
        replaceElement.replaceWith(template.content.firstChild);
    }
    let retElement;
    Array.from(parentElement.getElementsByClassName("element-placer.js_PlaceElement_elementmarker")).forEach(markedelement=>{
        if (!markedelement.classList.contains("element-placer.js_PlaceElement_placedelementmarker")){
            markedelement.classList.add("element-placer.js_PlaceElement_placedelementmarker");
            retElement = markedelement;
        }
    });
    return retElement;
}

function PlaceElements(parentElement = document){
    configuration.forEach(confItm => {
        confItm.classes.forEach(clss => {
            Array.from(parentElement.getElementsByClassName(clss)).forEach(el => {
                PlaceElement(el, confItm.element);
            });
        });
    });
}

PlaceElements();