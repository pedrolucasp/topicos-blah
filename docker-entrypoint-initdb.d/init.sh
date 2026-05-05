#!/bin/sh

mongoimport --db topicos_dev --collection provedores \
            --file /docker-entrypoint-initdb.d/provedoresPel.json \
            --jsonArray
