import { logger } from "../utils/logger.js";
import fs from "fs/promises";
import path from "path";
import { TenantsDB } from "./tenantsDb.js";
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class InvalidTypeError extends ValidationError {
  constructor(fieldName: string, expectedType: string) {
    super(`Invalid type for field "${fieldName}". Expected ${expectedType}.`);
    this.name = "InvalidTypeError";
  }
}

export class ValueOutOfRangeError extends ValidationError {
  constructor(fieldName: string, min?: number | Date, max?: number | Date) {
    let message = `Value for field "${fieldName}" is out of range.`;
    if (min !== undefined && max !== undefined) {
      message += ` Expected between ${min} and ${max}.`;
    } else if (min !== undefined) {
      message += ` Expected greater than or equal to ${min}.`;
    } else if (max !== undefined) {
      message += ` Expected less than or equal to ${max}.`;
    }
    super(message);
    this.name = "ValueOutOfRangeError";
  }
}

export class RequiredFieldError extends ValidationError {
  constructor(fieldName: string) {
    super(`The field "${fieldName}" is required.`);
    this.name = "RequiredFieldError";
  }
}

export type Node = {
  htmlTag: string;
  htmlAttributes: Record<string, string>;
  cssStyles: { mobile: Record<string, string>; tablet: Record<string, string>; desktop: Record<string, string> };
  scripts: Record<string, string>;
  innerText: string;
  children: Node[];
};

export class Compiler {
  static restrictedForms = ["sessions"];
  static functions: Record<string, (...args: any[]) => void> = {
    carousalSlider: function carousalSliderScript() {
      const container = document.currentScript!.parentElement!;

      const slidesWrapper = container.querySelector("[data-carousel-slides]");
      const prevBtn = container.querySelector("[data-carousel-prev]");
      const nextBtn = container.querySelector("[data-carousel-next]");
      const dotsContainer = container.querySelector("[data-carousel-dots]");

      let current = 0;

      function getSlides() {
        return slidesWrapper!.children;
      }

      function renderDots() {
        const slides = getSlides();
        dotsContainer!.innerHTML = "";

        for (let i = 0; i < slides.length; i++) {
          const dot = document.createElement("button");
          dot.setAttribute("data-radio-button-index", i as any);
          dot.style.opacity = i === current ? "1" : "0.5";
          dot.style.padding = "0";
          dot.style.flex = "0 0 auto";
          dot.style.width = "10px";
          dot.style.height = "10px";
          dot.style.borderRadius = "50%";
          dot.style.border = "none";
          dot.style.cursor = "pointer";
          dot.setAttribute("data-tp-schema-json", "false");

          dotsContainer!.appendChild(dot);
        }
      }

      function update() {
        const slides = getSlides();
        if (!slides.length) return;

        slides[current].scrollIntoView({
          behavior: "smooth",
          inline: "start"
        });

        const dots = dotsContainer!.querySelectorAll("[data-radio-button-index]");
        dots.forEach((dot, i) => {
          (dot as HTMLElement).style.opacity = i === current ? "1" : "0.5";
        });
      }

      // Buttons
      prevBtn!.addEventListener("click", () => {
        current = Math.max(0, current - 1);
        update();
      });

      nextBtn!.addEventListener("click", () => {
        current = Math.min(getSlides().length - 1, current + 1);
        update();
      });

      // Dot click (event delegation)
      dotsContainer!.addEventListener("click", (e) => {
        const dot = (e.target as HTMLElement).closest("[data-radio-button-index]");
        if (!dot) return;
        current = Number(dot.getAttribute("data-radio-button-index"));
        update();
      });

      // Scroll sync
      let scrollTimeout: any;
      slidesWrapper!.addEventListener("scroll", () => {
        clearTimeout(scrollTimeout);

        scrollTimeout = setTimeout(() => {
          const index = Math.round(slidesWrapper!.scrollLeft / slidesWrapper!.clientWidth);

          if (index !== current) {
            current = index;
            update();
          }
        }, 80);
      });

      // Observe slide changes (🔥 important for no-code editor)
      const observer = new MutationObserver(() => {
        renderDots();
        update();
      });

      observer.observe(slidesWrapper!, { childList: true });

      // Init
      renderDots();
      update();
    },
    authSignUpEmail: function authEmailSignUpScript() {
      const form = document.currentScript!.parentElement!;
      form.addEventListener(`submit`, async (event) => {
        event.preventDefault();
        const inputs = form.querySelectorAll("input[data-tp-input-type]");
        let email = "";
        let password = "";
        const customInputs: Record<string, string> = {};
        inputs.forEach((input) => {
          const inputType = input.getAttribute("data-tp-input-type");
          if (inputType === "email") {
            email = (input as HTMLInputElement).value;
          } else if (inputType === "password") {
            password = (input as HTMLInputElement).value;
          } else {
            const inputName = input.getAttribute("name");
            if (inputName) {
              customInputs[inputName] = (input as HTMLInputElement).value;
            }
          }
        });
        try {
          const response = await fetch("/tp-api/auth/signUp/email", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password, ...customInputs })
          });
          const result = await response.json();
          if (response.ok) {
            if(form.getAttribute("data-tp-redirect")) {
              window.location.href = form.getAttribute("data-tp-redirect")!;
              return;
            }
            alert("Signup successful!");
          } else {
            alert(`Signup failed: ${result.message}`);
          }
        } catch (error) {
          alert(`An error occurred: ${(error as any).message}`);
        }
      });
    },
    authSignInEmail: function authEmailSignInScript() {
      const form = document.currentScript!.parentElement!;
      form!.addEventListener("submit", async (event) => {
        event.preventDefault();
        const inputs = form!.querySelectorAll("input[data-tp-input-type]");
        let email = "";
        let password = "";
        const customInputs: Record<string, string> = {};
        inputs.forEach((input) => {
          const inputType = input.getAttribute("data-tp-input-type");
          if (inputType === "email") {
            email = (input as HTMLInputElement).value;
          } else if (inputType === "password") {
            password = (input as HTMLInputElement).value;
          } else {
            const inputName = input.getAttribute("name");
            if (inputName) {
              customInputs[inputName] = (input as HTMLInputElement).value;
            }
          }
        });
        try {
          const response = await fetch("/tp-api/auth/signIn/email", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password, ...customInputs })
          });
          const result = await response.json();
          if (response.ok) {
              if(form.getAttribute("data-tp-redirect")) {
              window.location.href = form.getAttribute("data-tp-redirect")!;
              return;
            }
            alert("Sign-in successful!");
          } else {
            alert(`Sign-in failed: ${result.message}`);
          }
        } catch (error) {
          alert(`An error occurred: ${(error as any).message}`);
        }
      });
    },
    submitForm: function submitFormScript() {
      const form = document.currentScript!.parentElement!;
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const protectedForm = form.getAttribute("data-tp-form-access") === "protected" ? "/protected" : "";
        const method = "POST";
        const action = "/tp-api" + protectedForm + "/submit-form" + "/" + form.getAttribute("data-tp-form-name");
        // const inputs = form.querySelectorAll('input[data-tp-input-type]');
        // const formData: Record<string, string> = {};
        // inputs.forEach((input) => {
        //   const inputName = input.getAttribute("name");
        //   if (inputName) {
        //     formData[inputName] = (input as HTMLInputElement).value;
        //   }
        // });
        const formData = new FormData(event.target as HTMLFormElement);
        const formDataObj: Record<string, any> = {};
        formData.forEach((value, key) => {
          if (formDataObj[key]) {
            // already exists → convert to array or append
            formDataObj[key] = Array.isArray(formDataObj[key]) ? [...formDataObj[key], value] : [formDataObj[key], value];
          } else {
            formDataObj[key] = value;
          }
        });
        try {
          const response = await fetch(action, {
            method,
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(formDataObj)
          });
          const result = await response.json();
          if (response.ok) {
              if(form.getAttribute("data-tp-redirect")) {
              window.location.href = form.getAttribute("data-tp-redirect")!;
              return;
            }
            alert("Form submitted successfully!");
          } else {
            alert(`Form submission failed: ${result.message}`);
          }
        } catch (error) {
          alert(`An error occurred: ${(error as any).message}`);
        }
      });
    },
  };

  static findOneElement(
    node: Node,
    query: {
      htmlTag: string;
      htmlAttributes: Record<string, string>;
      cssStyles: { mobile: Record<string, string>; tablet: Record<string, string>; desktop: Record<string, string> };
      scripts: string[];
    }
  ): Node | null {
    if (this.matchElement(node, query)) {
      return node;
    }
    for (const child of node.children) {
      const found = this.findOneElement(child, query);
      if (found) {
        return found;
      }
    }
    return null;
  }

  static findAllElements(
    node: Node,
    query: {
      htmlTag: string;
      htmlAttributes: Record<string, string>;
      cssStyles: { mobile: Record<string, string>; tablet: Record<string, string>; desktop: Record<string, string> };
      scripts: string[];
    },
    results: Node[] = []
  ): Node[] {
    if (this.matchElement(node, query)) {
      results.push(node);
    }
    for (const child of node.children) {
      this.findAllElements(child, query, results);
    }
    return results;
  }

  static matchElement(
    node: Node,
    query: {
      htmlTag: string;
      htmlAttributes: Record<string, string>;
      cssStyles: { mobile: Record<string, string>; tablet: Record<string, string>; desktop: Record<string, string> };
      scripts: string[];
    }
  ): boolean {
    const tagMatch = query.htmlTag ? node.htmlTag === query.htmlTag : true;
    const attributesMatch = query.htmlAttributes
      ? Object.entries(query.htmlAttributes).every(([key, value]) => node.htmlAttributes[key] === value)
      : true;
    const stylesMatch = (["mobile", "tablet", "desktop"] as const).every((device) =>
      Object.entries(query.cssStyles[device]).every(([key, value]) => node.cssStyles[device][key] === value)
    );
    const scriptsMatch = query.scripts.every((script) => node.scripts.hasOwnProperty(script));
    return tagMatch && attributesMatch && stylesMatch && scriptsMatch;
  }

  static validateDataAgainstSchema(data: any, schema: Record<string, any>) {
    // validate according to parseForm function and return key value pair object after validation else throw error
    const validatedData: any = {};
    Object.entries(schema).forEach(([key, value]) => {
      const inputType = value.schema.type;
      switch (inputType) {
        case "text":
        case "email":
        case "password":
        case "textarea":
          if (value.schema.required && !data[key]) {
            throw new RequiredFieldError(`Field "${key}" is required.`);
          }
          if (typeof data[key] !== "string") {
            throw new InvalidTypeError(key, "string");
          }
          validatedData[key] = data[key];
          break;
        case "checkbox":
          if (value.schema.required && !data[key]) {
            throw new RequiredFieldError(`Field "${key}" is required.`);
          }
          if (typeof data[key] !== "string" || value.schema.value !== data[key]) {
            throw new InvalidTypeError(key, `checkbox value "${value.schema.value}"`);
          }
          validatedData[key] = data[key];
          break;
        case "number":
        case "range":
          if (value.schema.required && (data[key] === undefined || data[key] === null || data[key] === "")) {
            throw new RequiredFieldError(`Field "${key}" is required.`);
          }
          data[key] = Number(data[key]);
          if (isNaN(data[key])) {
            throw new InvalidTypeError(key, "number");
          }
          if (value.schema.min !== undefined && data[key] < value.schema.min) {
            throw new ValueOutOfRangeError(key, value.schema.min, undefined);
          }
          if (value.schema.max !== undefined && data[key] > value.schema.max) {
            throw new ValueOutOfRangeError(key, undefined, value.schema.max);
          }
          validatedData[key] = data[key];
          break;
        case "date":
          const dateValue = new Date(data[key]);
          if (isNaN(dateValue.getTime())) {
            throw new InvalidTypeError(key, "date");
          }
          if (value.schema.min !== undefined && dateValue < value.schema.min) {
            throw new ValueOutOfRangeError(key, value.schema.min, undefined);
          }
          if (value.schema.max !== undefined && dateValue > value.schema.max) {
            throw new ValueOutOfRangeError(key, undefined, value.schema.max);
          }
          validatedData[key] = dateValue;
          break;
        case "select":
          if (value.schema.required && !data[key]) {
            throw new RequiredFieldError(`Field "${key}" is required.`);
          }
          if (!value.schema.options.includes(data[key])) {
            throw new ValidationError(`Invalid value for ${key}. Expected one of ${value.schema.options.join(", ")}.`);
          }
          validatedData[key] = data[key];
          break;
        case "multiple-select":
          if (value.schema.required && (!data[key] || (Array.isArray(data[key]) && data[key].length === 0))) {
            throw new RequiredFieldError(`Field "${key}" is required.`);
          }
          if (!Array.isArray(data[key])) {
            throw new InvalidTypeError(key, "array");
          }
          validatedData[key] = data[key];
          break;
        case "radio":
          if (value.schema.required && !data[key]) {
            throw new RequiredFieldError(`Field "${key}" is required.`);
          }
          if (!value.schema.options.includes(data[key])) {
            throw new ValidationError(`Invalid value for ${key}. Expected one of ${value.schema.options.join(", ")}.`);
          }
          validatedData[key] = data[key];
          break;
        default:
          break;
      }
    });
    return validatedData;
  }

  static async insertDataIntoTenantDB(tenantDBName: string, collectionName: string, data: any) {
    const tenantDB = TenantsDB.getInstance().getDb(tenantDBName);
    try {
      await tenantDB.collection(collectionName).insertOne({ ...data, createdAt: new Date() });
    } catch (error) {
      logger.error("Error inserting data into tenant DB:", error);
      throw error;
    }
  }

  static findFormElements(elements: any[]): any[] {
    let formElements: any[] = [];
    for (const element of elements) {
      if (element.htmlTag === "form") {
        formElements.push(element);
      }
      if (element.children && element.children.length > 0) {
        formElements = formElements.concat(Compiler.findFormElements(element.children));
      }
    }
    return formElements;
  }
  static parseForm(form: any) {
    const formName = form.htmlAttributes["data-tp-form-name"];
    const formType = form.htmlAttributes["data-tp-form-type"];
    const formSchema: Record<string, any> = {};
    const radioGroups: Record<string, { required: boolean; options: string[] }> = {};
    const multipleSelectGroups: Record<string, { required: boolean; options: string[] }> = {};
    form?.children.forEach((label: any, _index: number) => {
      label.children.forEach((child: any) => {
        if (!child.htmlAttributes) {
          return;
        }
        switch (child.htmlAttributes["data-tp-input-type"]) {
          case "text":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "email":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "password":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "number":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "date":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "textarea":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "range":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseInput(child);
            break;
          case "checkbox":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseCheckBox(child);
            break;
          case "select":
            formSchema[child.htmlAttributes["name"]] = Compiler.parseSelect(child);
            break;
          case "multiple-select": {
            const groupName = child.htmlAttributes["name"];
            const required = child.htmlAttributes["required"] === "true" ? true : false;
            if (!multipleSelectGroups[groupName]) {
              multipleSelectGroups[groupName] = { required, options: [] };
            }
            if (required === true) {
              multipleSelectGroups[groupName].required = true;
            }
            multipleSelectGroups[groupName].options = [...multipleSelectGroups[groupName].options, child.htmlAttributes["value"]];
            break;
          }
          case "radio": {
            const groupName = child.htmlAttributes["name"];
            const required = child.htmlAttributes["required"] === "true" ? true : false;
            if (!radioGroups[groupName]) {
              radioGroups[groupName] = { required, options: [] };
            }
            if (required === true) {
              radioGroups[groupName].required = true;
            }
            radioGroups[groupName].options = [...radioGroups[groupName].options, child.htmlAttributes["value"]];
            break;
          }
          default:
            break;
        }
      });
    });
    // save each parsed radioGroups and multipleSelectGroups in formSchema with name as key and options as value
    Object.entries(radioGroups).forEach(([groupName, values]) => {
      formSchema[groupName] = {
        name: groupName,
        schema: {
          type: "radio",
          required: values.required,
          options: values.options
        }
      };
    });

    Object.entries(multipleSelectGroups).forEach(([groupName, values]) => {
      formSchema[groupName] = {
        name: groupName,
        schema: {
          type: "multiple-select",
          required: values.required,
          options: values.options
        }
      };
    });

    return { name: formName, type: formType, schema: formSchema };
  }

  static parseInput(input: any) {
    let schema: any;
    switch (input.htmlAttributes["data-tp-input-type"]) {
      case "text":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false
          }
        };
        break;
      case "email":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false
          }
        };
        break;
      case "password":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false
          }
        };
        break;
      case "number":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false,
            min: input.htmlAttributes["min"] ? Number(input.htmlAttributes["min"]) : undefined,
            max: input.htmlAttributes["max"] ? Number(input.htmlAttributes["max"]) : undefined
          }
        };
        break;
      case "date":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false,
            min: input.htmlAttributes["min"] ? new Date(input.htmlAttributes["min"]) : undefined,
            max: input.htmlAttributes["max"] ? new Date(input.htmlAttributes["max"]) : undefined
          }
        };
        break;
      case "textarea":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false
          }
        };
        break;
      case "range":
        schema = {
          name: input.htmlAttributes["name"],
          schema: {
            type: input.htmlAttributes["data-tp-input-type"],
            required: input.htmlAttributes["required"] === "true" ? true : false,
            min: input.htmlAttributes["min"] ? Number(input.htmlAttributes["min"]) : undefined,
            max: input.htmlAttributes["max"] ? Number(input.htmlAttributes["max"]) : undefined
          }
        };
        break;
      default:
        break;
    }
    return schema;
  }

  static parseRadioGroups(radioGroups: { [groupName: string]: { required: boolean; options: string[] } }) {
    return Object.entries(radioGroups).map(([groupName, values]) => {
      return {
        name: groupName,
        schema: {
          type: "radio",
          required: values.required,
          options: values.options
        }
      };
    });
  }

  static parseSelect(select: any) {
    const options = select.children.filter((child: any) => child.htmlTag === "option").map((option: any) => option.htmlAttributes["value"]);
    return {
      name: select.htmlAttributes["name"],
      schema: {
        type: "select",
        required: select.htmlAttributes["required"] === "true" ? true : false,
        options
      }
    };
  }

  static parseMultipleSelectGroups(multipleSelectGroups: { [groupName: string]: { required: boolean; options: string[] } }) {
    return Object.entries(multipleSelectGroups).map(([groupName, values]) => {
      return {
        name: groupName,
        schema: {
          type: "multiple-select",
          required: values.required,
          options: values.options
        }
      };
    });
  }

  static parseCheckBox(checkbox: any) {
    return {
      name: checkbox.htmlAttributes["name"],
      schema: {
        type: "checkbox",
        value: checkbox.htmlAttributes["value"],
        required: checkbox.htmlAttributes["required"] === "true" ? true : false
      }
    };
  }
  static getFunctionText(functionName: string) {
    return this.functions[functionName] ? this.functions[functionName].toString().replace(/__name\([^)]*\);?/g, "") : "";
  }
  static getIIFEText(functionText: string) {
    return `(${functionText})()`;
  }
  static selfClosingTags = ["input", "img", "br", "hr", "meta", "link"];

  static compile(node: any) {
    let tag = node.htmlTag;
    let htmlAttributes = Object.entries(node.htmlAttributes || {})
      .map(([key, value]) => {
        return value ? `${key}="${value}"` : `${key}`;
      })
      .join(" ");
    const children = node.children ? node.children.map(Compiler.compile).join("") : "";
    const scriptText = Compiler.getScriptTextFromJsonScripts(node);
    return Compiler.selfClosingTags.includes(tag)
      ? `<${tag} ${htmlAttributes} />`
      : `<${tag} ${htmlAttributes}>
  ${node.innerText ? node.innerText : ""}
  ${children}
  ${scriptText}
  </${tag}>`;
  }

  static async compileToHTML(children: any[], breakpoints: any, tenantDBName: string) {
    const compiledHtml = Compiler.getHTMLFileFromJsonElementsArray(children);
    const compiledCSS = Compiler.getCSSFileFromJsonElementsArray(children, breakpoints);
    // read static.css file and store in staticCSS variable
    const staticCSSPath = path.resolve(process.cwd(), "src", "webEngine", "static.css");
    const staticCSS = await fs.readFile(staticCSSPath, "utf-8");
    const html = `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <style data-tp-style-type="staticCSS">
        ${staticCSS}
      </style>
      <style data-tp-style-type="dynamicCSS">
        ${compiledCSS}
      </style>
    </head>
    <body>
      ${compiledHtml}
    </body>
    </html>`;
    return html;
  }

  static getScriptTextFromJsonScripts(node: any) {
    let scriptText = "";
    if (node.scripts) {
      Object.entries(node.scripts).forEach(([key, value]) => {
        const scriptId = `${node.id}-${key}`;
        scriptText += `<script id="${scriptId}">\n${Compiler.getIIFEText(Compiler.getFunctionText(key))}\n</script>`;
      });
    }
    return scriptText;
  }
  static getCSSTextFromJsonStyles(node: any, breakpoints = { mobile: 576, tablet: 768, desktop: 992 }) {
    let css = "";
    Object.entries(node.cssStyles || {}).forEach(([breakpoint, value]) => {
      const styles = value as Record<string, unknown>;
      if (breakpoint === "mobile") {
        css += `#${node.id} { \n ${Object.entries(styles)
          .map(([key, val]) => `${key}: ${val};`)
          .join("\n")} \n } \n`;
      } else if (breakpoint === "tablet") {
        css += `@media (min-width: ${breakpoints["tablet"]}px) and (max-width: ${breakpoints["desktop"] || 992}px) { \n #${node.id} { \n ${Object.entries(
          styles
        )
          .map(([key, val]) => `${key}: ${val};`)
          .join("\n")} \n } \n }\n`;
      } else if (breakpoint === "desktop") {
        css += `@media (min-width: ${breakpoints[breakpoint]}px) { \n #${node.id} { \n ${Object.entries(styles)
          .map(([key, val]) => `${key}: ${val};`)
          .join("\n")} \n } \n }\n`;
      }
    });
    return css;
  }
  static getCSSFileFromJsonElementsArray(children: any[], breakpoints = { mobile: 576, tablet: 768, desktop: 992 }) {
    let cssText = "";
    children.forEach((child) => {
      cssText += Compiler.getCSSTextFromJsonStyles(child, breakpoints);
      if (child.children) {
        cssText += Compiler.getCSSFileFromJsonElementsArray(child.children, breakpoints);
      }
    });
    return cssText;
  }
  static getHTMLFileFromJsonElementsArray(children: any[]) {
    return children.map(Compiler.compile).join("\n");
  }
}
