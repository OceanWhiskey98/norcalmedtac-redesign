import { httpRouter } from "convex/server";
import { auth } from "./auth";
import {
  contactInquirySubmission,
  groupTrainingInquirySubmission,
  registrationSubmission,
} from "./submissionHttp";

const http = httpRouter();

auth.addHttpRoutes(http);

http.route({
  path: "/api/submissions/registration",
  method: "POST",
  handler: registrationSubmission,
});

http.route({
  path: "/api/submissions/contact",
  method: "POST",
  handler: contactInquirySubmission,
});

http.route({
  path: "/api/submissions/group-training",
  method: "POST",
  handler: groupTrainingInquirySubmission,
});

export default http;
