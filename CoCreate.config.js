module.exports = {
    "organizationId": "",
    "key": "",
    "host": "",
    "sources": [
        {
            "array": "files",
            "object": {
                "name": "index.html",
                "path": "/docs/resize",
                "pathname": "/docs/resize/index.html",
                "src": "{{./docs/index.html}}",
                "host": [
                    "*"
                ],
                "directory": "resize",
                "content-type": "{{content-type}}",
                "public": "true"
            }
        }
    ]
};