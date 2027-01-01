
package com.srev.backend.service;

import com.srev.backend.entity.DatabaseSequence;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import static org.springframework.data.mongodb.core.query.Criteria.where;

@Service
public class MongoSequenceService {

    private final MongoTemplate mongoTemplate;

    public MongoSequenceService(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    public Long generateSequence(String sequenceName) {

        DatabaseSequence counter = mongoTemplate.findAndModify(
                Query.query(where("_id").is(sequenceName)),
                new Update().inc("sequence", 1),
                FindAndModifyOptions.options()
                        .returnNew(true)
                        .upsert(true),
                DatabaseSequence.class
        );

        if (counter == null || counter.getSequence() == null) {
            throw new IllegalStateException(
                    "Could not generate ID for: " + sequenceName
            );
        }

        return counter.getSequence();
    }
}
