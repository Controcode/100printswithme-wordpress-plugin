const { JSDOM } = require("jsdom");

const dom = new JSDOM(`
<!DOCTYPE html>
<body>
    <form class="hundredp-manual-inputs-form"></form>
</body>
`);

const document = dom.window.document;
const formElement = document.querySelector('.hundredp-manual-inputs-form');

const mapping = { key: "visitor_name", type: "text" };

const wrapper = document.createElement( 'div' );
const input = document.createElement( 'input' );
input.type = mapping.type;
input.name = mapping.key;
input.value = "John Doe"; // user typed this
wrapper.appendChild( input );
formElement.appendChild( wrapper );

const formData = new dom.window.FormData( formElement );
const payload = {};
for ( const [ key, value ] of formData.entries() ) {
    payload[key] = value;
}

console.log("PAYLOAD:", payload);
