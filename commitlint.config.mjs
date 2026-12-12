/** Conventional Commits with a required scope: the component name, or site|registry|tokens|core|docs|ci. */
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-empty": [2, "never"],
  },
};
