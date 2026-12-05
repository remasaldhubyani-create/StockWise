/* global $ */
// ApiClient: every request to PHP goes through this class.
// It uses jQuery $.ajax (same as Lab 3), so the page never reloads.
//   ApiClient.get("products.php").done(...).fail(...)
export default class ApiClient {
  static baseUrl = "/api/";
  static csrf = ""; // the CSRF token from PHP (auth.php?action=me)


  static get(file, data) {
    return $.ajax({
      url: ApiClient.baseUrl + file,
      method: "GET",
      dataType: "json",
      data: data,
    });
  }

  static post(file, data) {
    return $.ajax({
      url: ApiClient.baseUrl + file,
      method: "POST",
      dataType: "json",
       data: { ...data, csrf: ApiClient.csrf },
    });
  }

  // the error message that PHP sent back
  static errorText(xhr) {
    if (xhr.responseJSON && xhr.responseJSON.error) {
      return xhr.responseJSON.error;
    }
    return "Cannot reach the server. Is PHP running?";
  }
}
