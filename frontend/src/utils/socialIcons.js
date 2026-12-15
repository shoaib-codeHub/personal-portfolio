
import {
    FaGithub,
    FaLinkedin,
    FaFacebook,
    FaInstagram,
    FaYoutube,
    FaTwitter,
    FaGlobe,
} from "react-icons/fa";

export const socialIcons = {
    github: FaGithub,
    linkedin: FaLinkedin,
    facebook: FaFacebook,
    instagram: FaInstagram,
    youtube: FaYoutube,
    twitter: FaTwitter,
    x: FaTwitter,
    website: FaGlobe,
};

export function getSocialIcon(iconName) {
    return socialIcons[iconName?.toLowerCase()] || FaGlobe;
}
