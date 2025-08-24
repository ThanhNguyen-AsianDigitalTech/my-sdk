const fs = require("fs");

const replacements = {
  BASE_URL:
    "https://api-wso2-101digital-sandbox.101digital.io/appstudio-application-service/1.0.0",
  AUTH_BASE_URL: "https://is-101digital-sandbox.101digital.io",
};

const filePath = "./objects/axios-config/ASApiClient.ts"; // Adjust to your file path// Function to replace constants
function replaceConstants(filePath, replacements) {
  try {
    // Read the file content
    let fileContent = fs.readFileSync(filePath, "utf8");

    // Replace each constant
    for (const [key, newValue] of Object.entries(replacements)) {
      const regex = new RegExp(`const ${key} = ".*?";`, "g");
      fileContent = fileContent.replace(regex, `const ${key} = "${newValue}";`);
    }

    // Write the updated content back to the file
    fs.writeFileSync(filePath, fileContent, "utf8");
    console.log("Constants replaced successfully!");
  } catch (error) {
    console.error("Error replacing constants:", error);
  }
}

// Run the replacement
replaceConstants(filePath, replacements);
