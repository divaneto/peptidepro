import { MedusaService } from "@medusajs/framework/utils"
import ContactMessage from "./models/contact-message"
import Subscriber from "./models/subscriber"

class InboxModuleService extends MedusaService({ ContactMessage, Subscriber }) {}

export default InboxModuleService
